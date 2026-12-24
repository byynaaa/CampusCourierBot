
# =====================================
# CAMPUS COURIER BOT
# MAIN PROGRAM
# =====================================

import time

from algorithms.bfs import bfs
from algorithms.dfs import dfs
from algorithms.fuzzy import fuzzy_priority

from environment.campus_map import (
    MAP_SIZE,
    START,
    START_NAME,
    DESTINATIONS,
    DESTINATION_DATA,
    OBSTACLES,
    calculate_path_cost
)

from visualization.display import display_map


# =====================================
# INPUT VALIDATION
# =====================================

def get_score_input(message, default_value):
    while True:
        value = input(
            f"{message} [{default_value}]: "
        ).strip()

        if value == "":
            return default_value

        try:
            number = int(value)

            if 0 <= number <= 100:
                return number

            print("Masukkan nilai antara 0 sampai 100")

        except ValueError:
            print("Masukkan angka yang valid")


# =====================================
# UPDATE PACKAGE CONDITIONS
# =====================================

def configure_packages():

    print("\nPENGATURAN KONDISI PAKET")
    print("Tekan Enter untuk menggunakan nilai awal")

    for location, data in DESTINATION_DATA.items():

        print("\n" + "-" * 45)
        print(f"Lokasi       : {location}")
        print(f"Package ID   : {data['package_id']}")

        data["urgency"] = get_score_input(
            "Urgensi paket",
            data["urgency"]
        )

        data["congestion"] = get_score_input(
            "Kepadatan area",
            data["congestion"]
        )

        data["delivered"] = False


# =====================================
# CALCULATE DELIVERY PRIORITY
# =====================================

def calculate_delivery_priority():

    priorities = []

    for location, position in DESTINATIONS.items():

        data = DESTINATION_DATA[location]

        priority = fuzzy_priority(
            data["urgency"],
            data["congestion"]
        )

        priorities.append({
            "name": location,
            "position": position,
            "package_id": data["package_id"],
            "priority": priority
        })

    # Prioritas tertinggi dikirim terlebih dahulu
    priorities.sort(
        key=lambda item: item["priority"],
        reverse=True
    )

    return priorities


# =====================================
# SELECT SEARCH ALGORITHM
# =====================================

def select_algorithm():

    print("\nPILIH ALGORITMA PENCARIAN")
    print("1. Breadth First Search (BFS)")
    print("2. Depth First Search (DFS)")

    while True:

        choice = input("Pilihan (1/2): ").strip()

        if choice == "1":
            return bfs, "BFS"

        elif choice == "2":
            return dfs, "DFS"

        print("Pilihan tidak valid, coba lagi")


# =====================================
# DISPLAY PRIORITY LIST
# =====================================

def display_priorities(priorities):

    print("\n" + "=" * 55)
    print("       URUTAN PRIORITAS PENGIRIMAN")
    print("=" * 55)

    for index, item in enumerate(priorities, start=1):

        print(f"\n{index}. {item['name']}")
        print(f"   Paket    : {item['package_id']}")
        print(f"   Skor     : {item['priority']:.2f}")


# =====================================
# EXECUTE ONE DELIVERY ROUTE
# =====================================

def execute_route(
    search_function,
    algorithm_name,
    current_position,
    goal,
    destination_name
):

    print("\n" + "=" * 55)
    print(f"TUJUAN: {destination_name}")
    print(f"ALGORITMA: {algorithm_name}")
    print("=" * 55)

    # Mengukur waktu pencarian
    start_time = time.perf_counter()

    path, explored_nodes = search_function(
        current_position,
        goal,
        OBSTACLES,
        MAP_SIZE
    )

    execution_time = (
        time.perf_counter() - start_time
    ) * 1000

    if path is None:

        print("Jalur tidak ditemukan!")
        return None

    steps = len(path) - 1

    path_cost = calculate_path_cost(path)

    print("\nJalur ditemukan!")
    print(f"Jalur perjalanan : {path}")
    print(f"Jumlah langkah   : {steps}")
    print(f"Total biaya      : {path_cost}")
    print(f"Explored nodes   : {explored_nodes}")
    print(f"Execution time   : {execution_time:.4f} ms")

    print("\nVisualisasi perjalanan:")

    display_map(
        path,
        current_position,
        DESTINATIONS,
        OBSTACLES,
        MAP_SIZE
    )

    return {
        "path": path,
        "steps": steps,
        "cost": path_cost,
        "explored": explored_nodes,
        "time": execution_time
    }


# =====================================
# MAIN PROGRAM
# =====================================

def main():

    print("=" * 55)
    print("             CAMPUS COURIER BOT")
    print("  Intelligent Autonomous Package Delivery System")
    print("=" * 55)

    print(f"\nTitik awal : {START_NAME}")
    print(f"Jumlah paket: {len(DESTINATIONS)}")

    # 1. Mengatur kondisi setiap paket
    configure_packages()

    # 2. Menghitung prioritas menggunakan fuzzy
    priorities = calculate_delivery_priority()

    display_priorities(priorities)

    # 3. Memilih algoritma pencarian
    search_function, algorithm_name = select_algorithm()

    # 4. Menyiapkan perjalanan robot
    current_position = START

    total_steps = 0
    total_cost = 0
    total_explored = 0
    total_time = 0

    delivered_packages = 0

    print("\nROBOT MULAI PENGIRIMAN")
    print(f"Posisi robot: {START_NAME}")

    # 5. Mengirimkan paket berdasarkan prioritas fuzzy
    for item in priorities:

        result = execute_route(
            search_function,
            algorithm_name,
            current_position,
            item["position"],
            item["name"]
        )

        if result is None:
            print("\nPengiriman dihentikan karena jalur tidak ditemukan")
            return

        # Memperbarui posisi robot
        current_position = item["position"]

        # Memperbarui status paket
        DESTINATION_DATA[item["name"]]["delivered"] = True
        delivered_packages += 1

        total_steps += result["steps"]
        total_cost += result["cost"]
        total_explored += result["explored"]
        total_time += result["time"]

        print("\nSTATUS PENGIRIMAN")
        print(f"Paket         : {item['package_id']}")
        print(f"Lokasi        : {item['name']}")
        print("Status        : TERKIRIM")

    # 6. Kembali ke Delivery Depot
    print("\nSEMUA PAKET SUDAH DIKIRIM")
    print("Robot sedang kembali ke Delivery Depot")

    return_result = execute_route(
        search_function,
        algorithm_name,
        current_position,
        START,
        START_NAME
    )

    if return_result is None:
        print("\nRobot belum berhasil kembali ke depot")
        return

    total_steps += return_result["steps"]
    total_cost += return_result["cost"]
    total_explored += return_result["explored"]
    total_time += return_result["time"]

    current_position = START

    # 7. Ringkasan perjalanan
    print("\n" + "=" * 55)
    print("          DELIVERY COMPLETED")
    print("=" * 55)

    print(f"Algoritma          : {algorithm_name}")
    print(f"Paket terkirim     : {delivered_packages}")
    print(f"Total langkah      : {total_steps}")
    print(f"Total biaya        : {total_cost}")
    print(f"Total explored     : {total_explored}")
    print(f"Total waktu        : {total_time:.4f} ms")
    print(f"Posisi akhir robot : {START_NAME}")

    print("\nSELURUH PAKET BERHASIL DIANTARKAN")
    print("ROBOT KEMBALI KE DELIVERY DEPOT")
    print("=" * 55)


# =====================================
# PROGRAM ENTRY POINT
# =====================================

if __name__ == "__main__":
    main()
