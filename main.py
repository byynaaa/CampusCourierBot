
import time
from visualization.display import display_map
from algorithms.bfs import bfs
from algorithms.dfs import dfs
from algorithms.fuzzy import fuzzy_priority

from environment.campus_map import (
    MAP_SIZE,
    START,
    DESTINATIONS,
    OBSTACLES,
    DESTINATION_DATA,
    calculate_path_cost
)


def main():
    print("=" * 45)
    print("          SMART CAMPUS TOUR")
    print("=" * 45)

    print("\nPilih algoritma pencarian:")
    print("1. BFS")
    print("2. DFS")

    choice = input("\nMasukkan pilihan (1/2): ")

    if choice == "1":
        search_algorithm = bfs
        algorithm_name = "BFS"
    elif choice == "2":
        search_algorithm = dfs
        algorithm_name = "DFS"
    else:
        print("Pilihan tidak valid")
        return

    # Menghitung prioritas setiap destinasi
    priorities = {}

    for name, data in DESTINATION_DATA.items():
        priority = fuzzy_priority(
            data["interest"],
            data["crowd"]
        )
        priorities[name] = priority

    # Mengurutkan destinasi berdasarkan prioritas tertinggi
    visit_order = sorted(
        DESTINATIONS.keys(),
        key=lambda name: priorities[name],
        reverse=True
    )

    print("\nAlgoritma yang digunakan:", algorithm_name)
    print("\nUrutan kunjungan berdasarkan fuzzy:")

    for index, name in enumerate(visit_order, start=1):
        print(
            f"{index}. {name} "
            f"(Prioritas: {priorities[name]:.2f})"
        )

    current_position = START

    total_cost = 0
    total_steps = 0
    total_explored = 0
    total_time = 0

    print("\n" + "=" * 45)
    print("           HASIL PERJALANAN")
    print("=" * 45)

    for name in visit_order:
        goal = DESTINATIONS[name]

        start_time = time.perf_counter()

        path, explored = search_algorithm(
            current_position,
            goal,
            OBSTACLES,
            MAP_SIZE
        )

        end_time = time.perf_counter()

        execution_time = end_time - start_time

        if path is None:
            print(f"\nTidak ditemukan jalur ke {name}")
            return

        cost = calculate_path_cost(path)
        steps = len(path) - 1

        total_cost += cost
        total_steps += steps
        total_explored += explored
        total_time += execution_time

        print(f"\nTujuan: {name}")
        print(f"Jumlah langkah: {steps}")
        print(f"Biaya perjalanan: {cost}")
        print(f"Node diperiksa: {explored}")
        print(f"Waktu pencarian: {execution_time:.6f} detik")
        display_map(
    path,
            current_position,
            DESTINATIONS,
            OBSTACLES,
            MAP_SIZE
)
        current_position = goal

    print("\n" + "=" * 45)
    print("             RINGKASAN")
    print("=" * 45)

    print("Algoritma:", algorithm_name)
    print("Total destinasi:", len(visit_order))
    print("Total langkah:", total_steps)
    print("Total biaya:", total_cost)
    print("Total node diperiksa:", total_explored)
    print(f"Total waktu: {total_time:.6f} detik")

    print("\nPerjalanan Smart Campus Tour selesai!")


if __name__ == "__main__":
    main()
