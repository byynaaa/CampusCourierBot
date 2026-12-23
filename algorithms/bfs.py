
from collections import deque


def bfs(start, goal, obstacles, map_size):
    # Antrean untuk menyimpan posisi yang akan diperiksa
    queue = deque([[start]])

    # Menyimpan posisi yang sudah dikunjungi
    visited = {start}

    # Menghitung jumlah lokasi yang diperiksa
    explored_nodes = 0

    # Pergerakan: atas, bawah, kiri, kanan
    directions = [
        (-1, 0),
        (1, 0),
        (0, -1),
        (0, 1)
    ]

    while queue:
        path = queue.popleft()
        current = path[-1]
        explored_nodes += 1

        # Jika tujuan ditemukan
        if current == goal:
            return path, explored_nodes

        # Memeriksa empat arah pergerakan
        for dr, dc in directions:
            new_row = current[0] + dr
            new_col = current[1] + dc
            neighbor = (new_row, new_col)

            # Memastikan posisi masih di dalam peta
            if not (0 <= new_row < map_size and
                    0 <= new_col < map_size):
                continue

            # Menghindari penghalang dan lokasi yang sudah dikunjungi
            if neighbor in obstacles or neighbor in visited:
                continue

            visited.add(neighbor)
            queue.append(path + [neighbor])

    # Jika tidak ada jalur menuju tujuan
    return None, explored_nodes
