
def display_map(
    path,
    start,
    destinations,
    obstacles,
    map_size
):
    print("\nPETA SMART CAMPUS TOUR")
    print("S = Start | D = Destinasi | # = Penghalang | * = Jalur")

    for row in range(map_size):
        line = ""

        for col in range(map_size):
            position = (row, col)

            if position == start:
                symbol = "S"
            elif position in destinations.values():
                symbol = "D"
            elif position in obstacles:
                symbol = "#"
            elif path and position in path:
                symbol = "*"
            else:
                symbol = "."

            line += symbol + " "

        print(line)
