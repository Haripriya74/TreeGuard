"""
TreeGuard Plant Species Catalog
Covers 55+ common tree and plant species with scientific classification,
leaf morphology, and diagnostic visual features.
"""

SPECIES_CATALOG = [
    {
        "id": 1,
        "name": "Neem",
        "scientific_name": "Azadirachta indica",
        "family": "Meliaceae",
        "leaf_type": "Pinnately compound, serrated margin, falcate (curved) lanceolate leaflets",
        "features": "Dark green, curved leaflets with prominent serrated edges; fibrous grey bark",
        "common_region": "Tropical and subtropical regions, Indian subcontinent",
        "growth_type": "Evergreen tree"
    },
    {
        "id": 2,
        "name": "Peepal (Sacred Fig)",
        "scientific_name": "Ficus religiosa",
        "family": "Moraceae",
        "leaf_type": "Broad cordate (heart-shaped) with distinct elongated drip tip",
        "features": "Distinctive tail-like drip tip, prominent pale veins, glossy surface",
        "common_region": "South Asia, Indochina",
        "growth_type": "Semi-evergreen or deciduous tree"
    },
    {
        "id": 3,
        "name": "Banyan",
        "scientific_name": "Ficus benghalensis",
        "family": "Moraceae",
        "leaf_type": "Large, oval/elliptic, leathery, glossy with prominent reticulate veins",
        "features": "Thick leathery blade, aerial prop roots, prominent pale midrib",
        "common_region": "Indian subcontinent",
        "growth_type": "Massive evergreen tree"
    },
    {
        "id": 4,
        "name": "Gulmohar (Royal Poinciana)",
        "scientific_name": "Delonix regia",
        "family": "Fabaceae",
        "leaf_type": "Bipinnate compound, feathery and fern-like, delicate small leaflets",
        "features": "Double-pinnate fern-like foliage, umbrella canopy, vibrant scarlet flowers",
        "common_region": "Tropical worldwide, native to Madagascar",
        "growth_type": "Deciduous tree"
    },
    {
        "id": 5,
        "name": "Mango",
        "scientific_name": "Mangifera indica",
        "family": "Anacardiaceae",
        "leaf_type": "Simple, alternate, oblong-lanceolate, glossy dark green, undulating margin",
        "features": "Glossy leathery blades, reddish-pink new growth, fragrant foliage",
        "common_region": "Tropical Asia, cultivated globally",
        "growth_type": "Large evergreen tree"
    },
    {
        "id": 6,
        "name": "Teak",
        "scientific_name": "Tectona grandis",
        "family": "Lamiaceae",
        "leaf_type": "Very large, broad ovate-elliptic, rough upper surface, papery texture",
        "features": "Giant leaves (up to 45cm), rough sandpaper texture, stellate hairs on underside",
        "common_region": "South and Southeast Asia",
        "growth_type": "Large deciduous tree"
    },
    {
        "id": 7,
        "name": "Ashoka",
        "scientific_name": "Saraca asoca",
        "family": "Fabaceae",
        "leaf_type": "Evenly pinnate, lanceolate leaflets with wavy drooping young foliage",
        "features": "Drooping coppery-red young leaves, dense clusters of fragrant orange-red flowers",
        "common_region": "Central and Eastern Himalayas, Western Ghats",
        "growth_type": "Rainforest evergreen tree"
    },
    {
        "id": 8,
        "name": "Tulsi (Holy Basil)",
        "scientific_name": "Ocimum tenuiflorum",
        "family": "Lamiaceae",
        "leaf_type": "Simple, ovate, slightly toothed margin, glandular pubescent surface",
        "features": "Strong aromatic scent, purple-tinted green leaves, erect raceme inflorescence",
        "common_region": "Native across Southeast Asia",
        "growth_type": "Aromatic shrub"
    },
    {
        "id": 9,
        "name": "Sheesham (Indian Rosewood)",
        "scientific_name": "Dalbergia sissoo",
        "family": "Fabaceae",
        "leaf_type": "Alternate, imparipinnate with 3-5 leathery orbicular leaflets",
        "features": "Broadly rounded leaflets with pointed tip, zigzag rachis, furrowed bark",
        "common_region": "Sub-Himalayan tracts, Indus river basin",
        "growth_type": "Medium to large deciduous tree"
    },
    {
        "id": 10,
        "name": "Sal",
        "scientific_name": "Shorea robusta",
        "family": "Dipterocarpaceae",
        "leaf_type": "Simple, ovate-oblong, coriaceous (leathery), glossy with pinnate venation",
        "features": "Stiff leathery foliage with conspicuous secondary veins, cylindrical trunk",
        "common_region": "Sub-Himalayan belt, Central India",
        "growth_type": "Large deciduous or semi-deciduous tree"
    },
    {
        "id": 11,
        "name": "Eucalyptus",
        "scientific_name": "Eucalyptus globulus",
        "family": "Myrtaceae",
        "leaf_type": "Alternate, falcate (sickle-shaped) to lanceolate, aromatic, waxy",
        "features": "Blue-green sickle foliage, peeling smooth bark, strong cineole scent",
        "common_region": "Global plantations, native to Australia",
        "growth_type": "Tall fast-growing evergreen tree"
    },
    {
        "id": 12,
        "name": "Jacaranda",
        "scientific_name": "Jacaranda mimosifolia",
        "family": "Bignoniaceae",
        "leaf_type": "Bipinnately compound, fine fern-like with tiny elliptic leaflets",
        "features": "Delicate mimosa-like foliage, striking lilac-blue bell flowers",
        "common_region": "Subtropical zones worldwide",
        "growth_type": "Deciduous / semi-evergreen tree"
    },
    {
        "id": 13,
        "name": "Tamarind",
        "scientific_name": "Tamarindus indica",
        "family": "Fabaceae",
        "leaf_type": "Evenly pinnate, 10-20 pairs of small oblong-elliptic leaflets",
        "features": "Dense fine feathery canopy, small rounded leaflets that fold at night",
        "common_region": "Tropical Africa and South Asia",
        "growth_type": "Long-lived evergreen tree"
    },
    {
        "id": 14,
        "name": "Mahua",
        "scientific_name": "Madhuca longifolia",
        "family": "Sapotaceae",
        "leaf_type": "Simple, clustered at branch ends, elliptic-oblong, firm texture",
        "features": "Rusty pubescent young leaves, succulent sweet cream flowers",
        "common_region": "Central and North Indian plains",
        "growth_type": "Fast-growing deciduous tree"
    },
    {
        "id": 15,
        "name": "Sandalwood",
        "scientific_name": "Santalum album",
        "family": "Santalaceae",
        "leaf_type": "Opposite, thin, ovate to lanceolate, glabrous and shiny",
        "features": "Bright green glabrous leaves, hemiparasitic root habits, fragrant heartwood",
        "common_region": "Peninsular India, Indonesia",
        "growth_type": "Small tropical tree"
    },
    {
        "id": 16,
        "name": "Jackfruit",
        "scientific_name": "Artocarpus heterophyllus",
        "family": "Moraceae",
        "leaf_type": "Simple, obovate to elliptic, thick, glossy dark green, entire margin",
        "features": "Deep glossy green stiff leaves, cauliflorous massive fruit",
        "common_region": "South and Southeast Asia",
        "growth_type": "Large evergreen tree"
    },
    {
        "id": 17,
        "name": "Guava",
        "scientific_name": "Psidium guajava",
        "family": "Myrtaceae",
        "leaf_type": "Opposite, elliptic to oblong, prominent sunken veins on upper surface",
        "features": "Distinct parallel lateral veins, aromatic crushed foliage, smooth peeling bark",
        "common_region": "Tropical America, naturalized worldwide",
        "growth_type": "Small tree / large shrub"
    },
    {
        "id": 18,
        "name": "Jamun (Black Plum)",
        "scientific_name": "Syzygium cumini",
        "family": "Myrtaceae",
        "leaf_type": "Opposite, oblong-ovate, smooth, leathery with closely spaced secondary veins",
        "features": "Turpentine aroma when crushed, closely set lateral veins with intramarginal vein",
        "common_region": "Indian subcontinent, Southeast Asia",
        "growth_type": "Evergreen tropical tree"
    },
    {
        "id": 19,
        "name": "Coconut Palm",
        "scientific_name": "Cocos nucifera",
        "family": "Arecaceae",
        "leaf_type": "Large pinnate fronds (4-6m), linear-lanceolate rigid leaflets",
        "features": "Crown of arching feather fronds, unbranched columnar trunk with ring scars",
        "common_region": "Coastal tropical regions globally",
        "growth_type": "Pinnate palm"
    },
    {
        "id": 20,
        "name": "Papaya",
        "scientific_name": "Carica papaya",
        "family": "Caricaceae",
        "leaf_type": "Large palmate deeply 7-lobed blade with hollow long petioles",
        "features": "Prominently 7-9 lobed star-shaped blade, prominent whitish venation",
        "common_region": "Tropical Americas, cultivated globally",
        "growth_type": "Herbaceous tree-like plant"
    },
    {
        "id": 21,
        "name": "Hibiscus (China Rose)",
        "scientific_name": "Hibiscus rosa-sinensis",
        "family": "Malvaceae",
        "leaf_type": "Alternate, ovate, coarsely serrate or lobed margin, glossy green",
        "features": "Glossy toothed leaves, showy 5-petaled flowers with long staminal column",
        "common_region": "Tropical Asia, cultivated globally",
        "growth_type": "Evergreen ornamental shrub"
    },
    {
        "id": 22,
        "name": "Bougainvillea",
        "scientific_name": "Bougainvillea spectabilis",
        "family": "Nyctaginaceae",
        "leaf_type": "Alternate, simple, ovate-acuminate, thorny axillary stems",
        "features": "Thorny woody stems, papery brightly colored bracts surrounding tiny flowers",
        "common_region": "Native to South America, cultivated globally",
        "growth_type": "Thorny woody vine/shrub"
    },
    {
        "id": 23,
        "name": "Rubber Tree",
        "scientific_name": "Hevea brasiliensis",
        "family": "Euphorbiaceae",
        "leaf_type": "Trifoliate compound, 3 elliptic leaflets with smooth margins",
        "features": "Distinct 3-leaflet arrangement, prominent white latex when cut",
        "common_region": "Amazon basin, Southeast Asian plantations",
        "growth_type": "Deciduous tropical tree"
    },
    {
        "id": 24,
        "name": "Bamboo",
        "scientific_name": "Bambusa vulgaris",
        "family": "Poaceae",
        "leaf_type": "Linear-lanceolate, parallel venation, rough margin, short petiole",
        "features": "Narrow pointed blades with parallel veins, jointed hollow culms/canes",
        "common_region": "Tropical and subtropical worldwide",
        "growth_type": "Giant arborescent grass"
    },
    {
        "id": 25,
        "name": "Moringa (Drumstick)",
        "scientific_name": "Moringa oleifera",
        "family": "Moringaceae",
        "leaf_type": "Tripinnate compound, tiny obovate leaflets, pale green",
        "features": "Multi-divided delicate tripinnate leaves, corky whitish bark, slender pods",
        "common_region": "Sub-Himalayan northwestern India",
        "growth_type": "Fast-growing deciduous tree"
    },
    {
        "id": 26,
        "name": "Amla (Indian Gooseberry)",
        "scientific_name": "Phyllanthus emblica",
        "family": "Phyllanthaceae",
        "leaf_type": "Feathery closely spaced small oblong leaflets simulating pinnate leaf",
        "features": "Very fine closely packed leaflets on branchlets, smooth greenish bark",
        "common_region": "Tropical South Asia",
        "growth_type": "Small to medium deciduous tree"
    },
    {
        "id": 27,
        "name": "Palash (Flame of the Forest)",
        "scientific_name": "Butea monosperma",
        "family": "Fabaceae",
        "leaf_type": "Trifoliate compound, large rhomboid leathery leaflets",
        "features": "Stiff grey-pubescent 3-parted leaves, brilliant vermilion-orange flowers",
        "common_region": "Indian subcontinent, Indochina",
        "growth_type": "Medium-sized dry deciduous tree"
    },
    {
        "id": 28,
        "name": "Badam (Indian Almond)",
        "scientific_name": "Terminalia catappa",
        "family": "Combretaceae",
        "leaf_type": "Large obovate, clustered at twig ends, turns bright red/gold before falling",
        "features": "Horizontal pagodalike tiered branches, huge obovate leaves that turn scarlet",
        "common_region": "Coastal tropical regions",
        "growth_type": "Large deciduous tree"
    },
    {
        "id": 29,
        "name": "Kadamba",
        "scientific_name": "Neolamarckia cadamba",
        "family": "Rubiaceae",
        "leaf_type": "Large, opposite, glossy ovate-elliptic with prominent pale main veins",
        "features": "Large glossy dark green leaves, golden spherical pom-pom scented flower heads",
        "common_region": "South and Southeast Asia",
        "growth_type": "Fast-growing evergreen tree"
    },
    {
        "id": 30,
        "name": "Rain Tree",
        "scientific_name": "Samanea saman",
        "family": "Fabaceae",
        "leaf_type": "Bipinnate compound, 2-6 pairs of pinnae, asymmetric oblong leaflets",
        "features": "Broad umbrella canopy, leaflets fold in rainy weather and at dusk",
        "common_region": "Neotropics, widely planted roadside shade tree",
        "growth_type": "Sprawling umbrella tree"
    },
    {
        "id": 31,
        "name": "Indian Elm (Kanju / Holoptelea)",
        "scientific_name": "Holoptelea integrifolia",
        "family": "Ulmaceae",
        "leaf_type": "Simple, alternate, elliptic-ovate, entire margin, asymmetrical base",
        "features": "Smooth grey bark with offensive scent on crushing leaves/bark, papery samaras",
        "common_region": "Indian Peninsula and Indochina",
        "growth_type": "Large deciduous tree"
    },
    {
        "id": 32,
        "name": "Curry Leaf",
        "scientific_name": "Murraya koenigii",
        "family": "Rutaceae",
        "leaf_type": "Pinnate compound, 11-21 asymmetrical lanceolate leaflets with wavy margin",
        "features": "Highly pungent aromatic essential oils, asymmetric leaflet base",
        "common_region": "Native to Indian subcontinent",
        "growth_type": "Small aromatic tree/shrub"
    },
    {
        "id": 33,
        "name": "Silver Oak",
        "scientific_name": "Grevillea robusta",
        "family": "Proteaceae",
        "leaf_type": "Fern-like, deeply pinnatifid with silky silvery-white underside",
        "features": "Silvery reflective leaf undersides, golden bottle-brush flowers",
        "common_region": "Subtropical highlands, native to Australia",
        "growth_type": "Tall fast-growing evergreen tree"
    },
    {
        "id": 34,
        "name": "Common Fig",
        "scientific_name": "Ficus carica",
        "family": "Moraceae",
        "leaf_type": "Large, palmately 3-5 deeply lobed, rough scabrous upper surface",
        "features": "Deeply 3-5 lobed rough textured leaves, milky latex sap",
        "common_region": "Mediterranean and West Asia, cultivated globally",
        "growth_type": "Small deciduous tree"
    },
    {
        "id": 35,
        "name": "Champa (Plumeria / Frangipani)",
        "scientific_name": "Plumeria rubra",
        "family": "Apocynaceae",
        "leaf_type": "Long lanceolate to obovate, clustered at terminal tips, distinct parallel veins",
        "features": "Thick succulent swollen twigs, white latex, intensely fragrant 5-petal flowers",
        "common_region": "Central America, ubiquitous in tropical temples",
        "growth_type": "Succulent deciduous small tree"
    },
    {
        "id": 36,
        "name": "Pomegranate",
        "scientific_name": "Punica granatum",
        "family": "Lythraceae",
        "leaf_type": "Opposite or subopposite, glossy narrow oblong-lanceolate, entire margin",
        "features": "Glossy narrow leaves, spiny stem tips, bright scarlet tubular flowers",
        "common_region": "Mediterranean to Himalayas",
        "growth_type": "Deciduous shrub or small tree"
    },
    {
        "id": 37,
        "name": "Lemon (Citrus)",
        "scientific_name": "Citrus limon",
        "family": "Rutaceae",
        "leaf_type": "Simple alternate, elliptic, serrated margin, winged petiole with oil glands",
        "features": "Translucent pellucid oil glands visible against light, citrus aroma, axillary thorns",
        "common_region": "Cultivated worldwide, native to Northeast India",
        "growth_type": "Small thorny evergreen tree"
    },
    {
        "id": 38,
        "name": "Apple",
        "scientific_name": "Malus domestica",
        "family": "Rosaceae",
        "leaf_type": "Alternate, simple, ovate with serrated margins, downy underside",
        "features": "Finely serrated ovate leaves, pubescent downy underside, pink-white blossoms",
        "common_region": "Temperate regions worldwide, Central Asia",
        "growth_type": "Small deciduous orchard tree"
    },
    {
        "id": 39,
        "name": "Coffee",
        "scientific_name": "Coffea arabica",
        "family": "Rubiaceae",
        "leaf_type": "Opposite, elliptic, glossy dark green with wavy margins and pointed tip",
        "features": "Deep lustrous glossy surface, prominent sunken secondary veins, fragrant white star flowers",
        "common_region": "Tropical highlands, native to Ethiopia",
        "growth_type": "Evergreen understory shrub/tree"
    },
    {
        "id": 40,
        "name": "Tea",
        "scientific_name": "Camellia sinensis",
        "family": "Theaceae",
        "leaf_type": "Alternate, elliptic to lanceolate, serrate margin, leathery with fine hairs",
        "features": "Glossy serrate blades with translucent oil dots, manicured bush canopy",
        "common_region": "East, South, and Southeast Asia",
        "growth_type": "Evergreen shrub or small tree"
    },
    {
        "id": 41,
        "name": "Cashew",
        "scientific_name": "Anacardium occidentale",
        "family": "Anacardiaceae",
        "leaf_type": "Alternate, obovate to elliptic, leathery with rounded apex and prominent veins",
        "features": "Broad stiff rounded leaves, sprawling branches, cashew apple with kidney drupe",
        "common_region": "Native to Brazil, coastal India and Africa",
        "growth_type": "Evergreen tropical tree"
    },
    {
        "id": 42,
        "name": "Arjun",
        "scientific_name": "Terminalia arjuna",
        "family": "Combretaceae",
        "leaf_type": "Subopposite, oblong or elliptic, pale green, pair of glands at base of petiole",
        "features": "Smooth pinkish-grey peeling bark, buttressed base, distinctive 5-winged woody fruit",
        "common_region": "Riverbanks across Central and South India",
        "growth_type": "Large riparian tree"
    },
    {
        "id": 43,
        "name": "Bael (Golden Apple / Wood Apple)",
        "scientific_name": "Aegle marmelos",
        "family": "Rutaceae",
        "leaf_type": "Trifoliate compound (3 leaflets), ovate-lanceolate, aromatic",
        "features": "Tri-foliate sacred leaves symbolizing Shiva's trident, sharp straight axillary thorns",
        "common_region": "Dry deciduous forests of India and Southeast Asia",
        "growth_type": "Slow-growing spiny deciduous tree"
    },
    {
        "id": 44,
        "name": "Chir Pine",
        "scientific_name": "Pinus roxburghii",
        "family": "Pinaceae",
        "leaf_type": "Needle-like foliage in bundles of 3, slender, drooping, 20-35cm long",
        "features": "Three-needle bundles, deeply fissured dark reddish bark, woody cones",
        "common_region": "Himalayan foothills",
        "growth_type": "Evergreen coniferous tree"
    },
    {
        "id": 45,
        "name": "English Oak",
        "scientific_name": "Quercus robur",
        "family": "Fagaceae",
        "leaf_type": "Simple alternate, obovate with 4-7 pairs of rounded lobes, auriculate base",
        "features": "Characteristic undulating rounded lobed margins, acorn fruit on stalks",
        "common_region": "Temperate Europe and West Asia",
        "growth_type": "Massive long-lived deciduous tree"
    },
    {
        "id": 46,
        "name": "Sugar Maple",
        "scientific_name": "Acer saccharum",
        "family": "Sapindaceae",
        "leaf_type": "Palmately 5-lobed, sharp pointed lobes with deep U-shaped sinuses",
        "features": "Classic 5-pointed maple leaf, brilliant autumn yellow-orange-red foliage",
        "common_region": "North America",
        "growth_type": "Hardwood deciduous tree"
    },
    {
        "id": 47,
        "name": "Mediterranean Cypress",
        "scientific_name": "Cupressus sempervirens",
        "family": "Cupressaceae",
        "leaf_type": "Scale-like, minute, closely overlapping, decussate on four-sided twigs",
        "features": "Columnar pencil-shaped fastigiate crown, dense scale foliage, spherical seed cones",
        "common_region": "Mediterranean basin",
        "growth_type": "Strictly columnar evergreen conifer"
    },
    {
        "id": 48,
        "name": "Deodar Cedar",
        "scientific_name": "Cedrus deodara",
        "family": "Pinaceae",
        "leaf_type": "Needle-like, clustered in dense rosettes on short shoots, bright green",
        "features": "Drooping branch tips and leading shoot, barrel-shaped erect cones, aromatic wood",
        "common_region": "Western Himalayas",
        "growth_type": "Large pyramid evergreen conifer"
    },
    {
        "id": 49,
        "name": "Weeping Willow",
        "scientific_name": "Salix babylonica",
        "family": "Salicaceae",
        "leaf_type": "Alternate, narrow linear-lanceolate, finely serrulate, drooping branchlets",
        "features": "Long pendulous weeping twigs sweeping the ground, narrow graceful blades",
        "common_region": "Riparian temperate zones worldwide, native to China",
        "growth_type": "Deciduous weeping tree"
    },
    {
        "id": 50,
        "name": "Copperpod (Yellow Flame)",
        "scientific_name": "Peltophorum pterocarpum",
        "family": "Fabaceae",
        "leaf_type": "Bipinnately compound with 4-15 pairs of pinnae, tiny oblong leaflets",
        "features": "Rusty copper-brown seed pods, bright yellow fragrant upright blossoms",
        "common_region": "Coastal Southeast Asia, widely planted tropical shade tree",
        "growth_type": "Large deciduous shade tree"
    },
    {
        "id": 51,
        "name": "Pride of India (Jarul)",
        "scientific_name": "Lagerstroemia speciosa",
        "family": "Lythraceae",
        "leaf_type": "Opposite, large, oblong to ovate-elliptic, leathery with prominent veins",
        "features": "Large crinkly mauve/purple flowers, smooth mottled flaking bark",
        "common_region": "South and Southeast Asia",
        "growth_type": "Deciduous timber and ornamental tree"
    },
    {
        "id": 52,
        "name": "Indian Laburnum (Amaltas)",
        "scientific_name": "Cassia fistula",
        "family": "Fabaceae",
        "leaf_type": "Pinnate compound, 3-8 pairs of large ovate leaflets, smooth and glossy",
        "features": "Hanging racemes of luminous golden-yellow flowers, long dark cylindrical pods",
        "common_region": "Indian subcontinent and Southeast Asia",
        "growth_type": "Medium-sized deciduous tree"
    },
    {
        "id": 53,
        "name": "Subabul",
        "scientific_name": "Leucaena leucocephala",
        "family": "Fabaceae",
        "leaf_type": "Bipinnate compound, 4-9 pairs of pinnae, numerous small linear leaflets",
        "features": "Dense fine bipinnate foliage, white mimosa-like globose flower heads, flat pods",
        "common_region": "Tropical worldwide, native to Mexico/Central America",
        "growth_type": "Fast-growing nitrogen-fixing tree"
    },
    {
        "id": 54,
        "name": "Areca Palm (Golden Cane)",
        "scientific_name": "Dypsis lutescens",
        "family": "Arecaceae",
        "leaf_type": "Arched pinnate fronds with 40-60 pairs of narrow lanceolate leaflets",
        "features": "Clumping golden-yellow cane-like stems, feather-like arched green fronds",
        "common_region": "Madagascar, ubiquitous tropical garden palm",
        "growth_type": "Clustering feather palm"
    },
    {
        "id": 55,
        "name": "Golden Pothos (Money Plant)",
        "scientific_name": "Epipremnum aureum",
        "family": "Araceae",
        "leaf_type": "Cordate (heart-shaped) to ovate, glossy with yellow/white variegation",
        "features": "Heart-shaped waxy leaves with gold variegation, aerial rootlets on climbing nodes",
        "common_region": "Mo'orea (Society Islands), worldwide houseplant and climber",
        "growth_type": "Evergreen climbing vine"
    }
]

SPECIES_NAMES = [item["name"] for item in SPECIES_CATALOG]
SPECIES_MAP = {item["id"]: item for item in SPECIES_CATALOG}
SPECIES_NAME_MAP = {item["name"].lower(): item for item in SPECIES_CATALOG}

def get_species_by_name(name):
    if not name:
        return None
    name_clean = name.strip().lower()
    for sp in SPECIES_CATALOG:
        if sp["name"].lower() == name_clean or name_clean in sp["name"].lower():
            return sp
        if sp["scientific_name"].lower() == name_clean:
            return sp
    return None

def get_catalog_size():
    return len(SPECIES_CATALOG)
