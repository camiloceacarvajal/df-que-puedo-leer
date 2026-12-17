#!/usr/bin/env python3
"""Pone (o quita) en Brave las reglas de reglas-brave.txt. Brave tiene que estar cerrado.

Uso: poner-reglas.py            las pone y enciende el «Modo desarrollador» de los filtros
     poner-reglas.py --quitar   quita solo estas reglas
     --perfil CARPETA           usa otra carpeta de datos de Brave (para pruebas)

Solo cambia dos valores de «Local State»: brave.ad_block.custom_filters y brave.ad_block.developer_mode.
Antes deja un respaldo al lado, con la fecha en el nombre. También borra la copia armada de los filtros
(adblock_cache), que Brave vuelve a crear al abrirse.
"""
import argparse
import glob
import json
import os
import shutil
import sys
import time

AQUI = os.path.dirname(os.path.realpath(__file__))
PERFIL = os.path.expanduser("~/.config/BraveSoftware/Brave-Browser")


def brave_abierto(perfil):
    """Brave deja un enlace «SingletonLock» -> equipo-PID mientras usa la carpeta."""
    try:
        pid = os.readlink(os.path.join(perfil, "SingletonLock")).rsplit("-", 1)[1]
    except (OSError, IndexError):
        return False
    return os.path.exists(f"/proc/{pid}")


def main():
    p = argparse.ArgumentParser(description="Pone o quita las reglas de df.cl en Brave")
    p.add_argument("--quitar", action="store_true")
    p.add_argument("--perfil", default=PERFIL)
    a = p.parse_args()

    estado = os.path.join(a.perfil, "Local State")
    if not os.path.isfile(estado):
        sys.exit(f"No encuentro {estado}")
    if brave_abierto(a.perfil):
        sys.exit("Brave está abierto: ciérralo del todo y vuelve a intentarlo. No cambié nada.")

    with open(os.path.join(AQUI, "reglas-brave.txt"), encoding="utf-8") as f:
        reglas = [x.rstrip() for x in f if x.strip()]
    with open(estado, encoding="utf-8") as f:
        datos = json.load(f)

    bloque = datos.setdefault("brave", {}).setdefault("ad_block", {})
    otras = [x for x in bloque.get("custom_filters", "").splitlines() if x.rstrip() not in reglas]
    if a.quitar:
        nuevas = otras
    else:
        nuevas = otras + reglas
        bloque["developer_mode"] = True
    bloque["custom_filters"] = "\n".join(nuevas) + ("\n" if nuevas else "")
    if a.quitar and not any(x.strip() for x in otras):
        bloque["developer_mode"] = False

    respaldo = f"{estado}.respaldo-df-{time.strftime('%Y%m%d-%H%M%S')}"
    shutil.copy2(estado, respaldo)
    temporal = estado + ".df-tmp"
    with open(temporal, "w", encoding="utf-8") as f:
        json.dump(datos, f, ensure_ascii=False, separators=(",", ":"))
    shutil.copymode(estado, temporal)
    if brave_abierto(a.perfil):
        os.remove(temporal)
        sys.exit("Brave se abrió mientras tanto: ciérralo y vuelve a intentarlo. No cambié nada.")
    os.replace(temporal, estado)
    # Brave arranca con una copia ya armada de los filtros y no nota el cambio: sin ella, la rehace solo.
    for copia in glob.glob(os.path.join(glob.escape(a.perfil), "*", "adblock_cache", "engine*.dat")):
        os.remove(copia)
    print("Reglas quitadas." if a.quitar else "Reglas puestas.", f"Respaldo: {respaldo}")


if __name__ == "__main__":
    main()
