#!/bin/sh
# fetch.sh: the ground of the scene. The U.S. Geological Survey's 3D Elevation Program (public domain), Yosemite Valley,
# 1800 x 900 heights in metres as little-endian 32-bit floats (the first 6,480,000 bytes; what follows is the mask).
curl -s -m 180 -o yosemite-3dep.bip "https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer/exportImage?bbox=-119.72,37.675,-119.50,37.785&bboxSR=4326&imageSR=4326&size=1800,900&format=bip&pixelType=F32&interpolation=RSP_BilinearInterpolation&f=image"
ls -la yosemite-3dep.bip
