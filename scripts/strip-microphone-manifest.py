#!/usr/bin/env python3
"""Generate the temporary permission-free manifest; retain the opt-in source."""
from pathlib import Path
import sys
import xml.etree.ElementTree as ET

android = 'http://schemas.android.com/apk/res/android'
ET.register_namespace('android', android)
name = '{' + android + '}name'
source, target = map(Path, sys.argv[1:])
manifest = ET.parse(source)
root = manifest.getroot()
for element in list(root):
    if (element.tag.startswith('uses-permission') and
            element.get(name) == 'android.permission.RECORD_AUDIO') or (
            element.tag == 'uses-feature' and element.get(name) == 'android.hardware.microphone'):
        root.remove(element)
manifest.write(target, encoding='utf-8', xml_declaration=True)
