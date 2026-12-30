#!/bin/bash
# "Car Concept" by Eric Chadwick / DGG, CC-BY 4.0, from Khronos glTF Sample Assets. CREDIT IT IN THE VIDEO DESCRIPTION.
mkdir -p "${1:-/home/user/w/models/cc}"; curl -sfL -o "${1:-/home/user/w/models/cc}/CarConcept.glb" https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/CarConcept/glTF-Binary/CarConcept.glb
