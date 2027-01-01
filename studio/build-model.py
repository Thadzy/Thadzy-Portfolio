# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy", "scipy", "networkx", "trimesh", "fast-simplification"]
# ///
"""Turns the hexapod URDF and its CAD meshes into files small enough for the web.

Run it again only when the URDF changes:
    uv run studio/build-model.py <folder that holds hexapod_sw_urdf.urdf>

Writes studio/model/hexapod.glb (shapes) and studio/model/hexapod.json (joints, axes and limits).
That folder is private: git ignores it and the public site never contains it.
"""
import json
import subprocess
import sys
import xml.etree.ElementTree as ET
from pathlib import Path

import numpy as np
import trimesh

source = Path(sys.argv[1]).expanduser()
out = Path(__file__).parent / "model"
out.mkdir(parents=True, exist_ok=True)
urdf = ET.parse(source / "hexapod_sw_urdf.urdf").getroot()


def numbers(text):
    return [round(float(x), 9) for x in text.split()]


# Joints, exactly as the URDF gives them
joints = {}
for joint in urdf.findall("joint"):
    origin, axis, limit = joint.find("origin"), joint.find("axis"), joint.find("limit")
    joints[joint.get("name")] = {
        "xyz": numbers(origin.get("xyz")),
        "rpy": numbers(origin.get("rpy")),
        **({"axis": numbers(axis.get("xyz"))} if joint.get("type") == "revolute" else {}),
        **({"limit": [round(float(limit.get(k)), 6) for k in ("lower", "upper")]} if limit is not None else {}),
    }
legs = sorted({int(name.split("_")[1]) for name in joints})
(out / "hexapod.json").write_text(json.dumps({"legs": [
    {"id": n, **{part: joints[f"leg_{n}_{part}_{'fixed' if part == 'foot' else 'joint'}"] for part in ("waist", "hip", "knee", "foot")}}
    for n in legs
]}, indent=1) + "\n")


def material(part, piece):
    size = np.sort(piece.extents * 1000)
    if part == "base" and size[0] < 6 and size[1] > 150:
        return "plate"
    if part == "hip" and size[2] > 150:
        return "plate"
    if part == "knee" and piece.bounds[0][1] < -0.185:
        return "steel"  # foot
    if part != "base" and (size[2] < 31 and size[0] < 8 or size[1] < 11):
        return "steel"  # motor caps and spacers
    if part == "base" and piece.bounds.mean(0)[2] > 0.088 and size[2] < 75:
        return "grey"  # electronics, camera and lidar on the top deck
    return "black"


scene = trimesh.Scene()
total = 0
for part, file in {"base": "base_link", "waist": "leg_1_waist", "hip": "leg_1_hip", "knee": "leg_1_knee"}.items():
    mesh = trimesh.load(source / "meshes" / f"{file}.STL")
    mesh.merge_vertices()
    groups = {}
    for piece in mesh.split(only_watertight=False, repair=False):
        longest = piece.extents.max() * 1000
        if longest < 9:
            continue  # bolts and chips that are smaller than a few pixels on screen
        detail = (24, 2.6, 9) if part == "base" else (40, 4, 9)
        target = int(min(len(piece.faces), detail[0] + longest * detail[2 if longest > 150 else 1]))
        if target < len(piece.faces):
            piece = piece.simplify_quadric_decimation(face_count=target)
            if len(piece.faces) > 3 * target and longest < 50:
                piece = piece.convex_hull  # a small part that cannot be simplified keeps only its outline
                if len(piece.faces) > target:
                    piece = piece.simplify_quadric_decimation(face_count=target)
        groups.setdefault(material(part, piece), []).append(trimesh.graph.smooth_shade(piece, angle=np.radians(32)))
    for name, pieces in groups.items():
        merged = trimesh.util.concatenate(pieces)
        merged.visual = trimesh.visual.TextureVisuals(material=trimesh.visual.material.PBRMaterial(name=name))
        merged.vertex_normals  # so that they are exported
        scene.add_geometry(merged, node_name=f"{part}_{name}", geom_name=f"{part}_{name}")
        total += len(merged.faces) * (1 if part == "base" else len(legs))
        print(f"{part}_{name}: {len(pieces)} pieces, {len(merged.faces)} triangles")

raw = out / "raw.glb"
raw.write_bytes(trimesh.exchange.gltf.export_glb(scene, include_normals=True))
subprocess.run(["npx", "--yes", "@gltf-transform/cli@4", "meshopt", str(raw), str(out / "hexapod.glb"), "--level", "medium"], check=True, stdout=subprocess.DEVNULL)
raw.unlink()
print(f"{total} triangles on screen, {(out / 'hexapod.glb').stat().st_size / 1000:.0f} kB")
