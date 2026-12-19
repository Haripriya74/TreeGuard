let modelPromise;

const loadHealthModel = () => {
  if (!modelPromise) {
    const modelUrl = `${import.meta.env.BASE_URL}tree-health-model/model.json`;
    const metadataUrl = `${import.meta.env.BASE_URL}tree-health-model/metadata.json`;
    modelPromise = import('@teachablemachine/image')
      .then((tmImage) => {
        const loadFn = tmImage.load || (tmImage.default && tmImage.default.load);
        if (!loadFn) {
          throw new Error('Teachable Machine image loader function not found.');
        }
        return loadFn(modelUrl, metadataUrl);
      })
      .catch((error) => {
        modelPromise = null;
        throw error;
      });
  }
  return modelPromise;
};

export const predictTreeHealth = async (file) => {
  if (!file || (!(file instanceof File) && !(file instanceof Blob))) {
    throw new Error('Select a tree photo before running health prediction.');
  }

  const model = await loadHealthModel();
  const labels = model.getClassLabels();
  if (!Array.isArray(labels)) {
    throw new Error('The health model did not provide its class labels.');
  }
  const normalizedLabels = labels.map((label) => label.trim().toLowerCase());
  if (!normalizedLabels.includes('healthy') || !normalizedLabels.includes('diseased')) {
    throw new Error('The health model must contain Healthy and Diseased classes.');
  }

  const imageUrl = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = imageUrl;
    if (typeof image.decode === 'function') {
      await image.decode().catch(() => new Promise((resolve, reject) => {
        image.onload = resolve;
        image.onerror = reject;
      }));
    } else {
      await new Promise((resolve, reject) => {
        image.onload = resolve;
        image.onerror = reject;
      });
    }

    const predictions = await model.predict(image);
    if (!Array.isArray(predictions) || predictions.length === 0) {
      throw new Error('The health model did not return a prediction.');
    }

    const healthyPred = predictions.find((p) => p.className.trim().toLowerCase() === 'healthy');
    const diseasedPred = predictions.find((p) => p.className.trim().toLowerCase() === 'diseased');

    const deadPred = predictions.find((p) => p.className.trim().toLowerCase() === 'dead');

    const prediction = predictions.reduce((best, current) =>
      current.probability > best.probability ? current : best
    );
    const label = prediction.className.trim();
    const normalizedLabel = label.toLowerCase();
    if (!['healthy', 'diseased', 'dead'].includes(normalizedLabel)
        || !Number.isFinite(prediction.probability)
        || prediction.probability < 0
        || prediction.probability > 1) {
      throw new Error('The health model returned an invalid prediction.');
    }

    const probHealthy = healthyPred ? healthyPred.probability : 0;
    const probDiseased = diseasedPred ? diseasedPred.probability : 0;
    const probDead = deadPred ? deadPred.probability : 0;
    const margin = Math.abs(probHealthy - probDiseased);

    // Safe handling of uncertain predictions:
    // If top confidence is below 60% or margin is under 12%,
    // display "Unable to determine tree health. Please upload a clearer image."
    const isUncertain = prediction.probability < 0.60 || (margin < 0.12 && !probDead);

    return {
      label,
      confidence: prediction.probability,
      confidencePercentage: Math.round(prediction.probability * 100),
      isUncertain,
      uncertaintyMessage: isUncertain ? 'Unable to determine tree health. Please upload a clearer image.' : '',
      probabilities: {
        Healthy: probHealthy,
        Diseased: probDiseased,
        Dead: probDead,
      },
      allPredictions: predictions,
    };
  } finally {
    URL.revokeObjectURL(imageUrl);
  }
};
