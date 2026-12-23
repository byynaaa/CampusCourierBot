
# Ukuran peta kampus
MAP_SIZE = 15

# Titik awal agen
START = (14, 0)

# Daftar lokasi tujuan
DESTINATIONS = {
    "Perpustakaan TelU": (2, 2),
    "SWK Ketintang": (3, 11),
    "Aula Utama TelU": (7, 3),
    "Laboratorium Fakultas": (9, 11),
    "Taman Kampus": (1, 7)
}

# Lokasi yang tidak bisa dilewati
OBSTACLES = {
    (4, 4), (4, 5), (4, 6),
    (5, 6), (6, 6),
    (8, 2), (8, 3), (8, 4),
    (10, 8), (10, 9), (10, 10),
    (11, 3), (12, 3)
}

# Jenis biaya perjalanan
TERRAIN_COSTS = {
    "rendah": 1,
    "sedang": 3,
    "tinggi": 5
}

# Lokasi dengan biaya perjalanan sedang
MEDIUM_TERRAIN = {
    (2, 5), (2, 6), (3, 6),
    (6, 8), (6, 9), (7, 9),
    (9, 5), (9, 6), (12, 8)
}

# Lokasi dengan biaya perjalanan tinggi
HIGH_TERRAIN = {
    (1, 3), (1, 4), (5, 10),
    (6, 10), (7, 10), (13, 5)
}

def get_cell_cost(position):
    if position in OBSTACLES:
        return None

    if position in HIGH_TERRAIN:
        return TERRAIN_COSTS["tinggi"]

    if position in MEDIUM_TERRAIN:
        return TERRAIN_COSTS["sedang"]

    return TERRAIN_COSTS["rendah"]


def calculate_path_cost(path):
    if path is None:
        return 0

    total_cost = 0

    for position in path[1:]:
        total_cost += get_cell_cost(position)

    return total_cost

# Data minat dan keramaian setiap destinasi
DESTINATION_DATA = {
    "Perpustakaan TelU": {
        "interest": 90,
        "crowd": 30
    },
    "SWK Ketintang": {
        "interest": 80,
        "crowd": 85
    },
    "Aula Utama TelU": {
        "interest": 70,
        "crowd": 40
    },
    "Laboratorium Fakultas": {
        "interest": 60,
        "crowd": 50
    },
    "Taman Kampus": {
    "interest": 10,
    "crowd": 95
    }
}
