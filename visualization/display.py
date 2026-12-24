
# =====================================
# CAMPUS COURIER BOT
# MAP VISUALIZATION
# =====================================


def display_map(
    path,
    start,
    destinations,
    obstacles,
    map_size
):
    print("\n" + "=" * 45)
    print("       CAMPUS COURIER BOT MAP")
    print("=" * 45)

    print("R = Robot")
    print("D = Delivery Location")
    print("H = Home / Delivery Depot")
    print("# = Obstacle")
    print("* = Delivery Route")
    print(". = Available Road")

    # Posisi tujuan perjalanan
    goal = path[-1] if path else None

    # Posisi awal perjalanan
    route_start = path[0] if path else start

    print("\n")

    for row in range(map_size):
        line = ""

        for col in range(map_size):
            position = (row, col)

            # Tujuan akhir perjalanan
            if position == goal:
                if position in destinations.values():
                    symbol = "D"
                else:
                    symbol = "H"

            # Posisi awal robot pada rute
            elif position == route_start:
                symbol = "R"

            # Lokasi depot
            elif position == (14, 0):
                symbol = "H"

            # Penghalang
            elif position in obstacles:
                symbol = "#"

            # Lokasi penerima paket lainnya
            elif position in destinations.values():
                symbol = "D"

            # Jalur yang ditemukan algoritma
            elif path and position in path:
                symbol = "*"

            else:
                symbol = "."

            line += symbol + " "

        print(line)

    if path:
        print("\nPosisi awal robot :", path[0])
        print("Lokasi tujuan     :", path[-1])
        print("Jumlah titik jalur:", len(path))
    else:
        print("\nJalur tidak ditemukan")

    print("=" * 45)
