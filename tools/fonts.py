"""Build the optional local font subsets. Run from the repository root."""
from pathlib import Path
import shutil
import sys
from fontTools import subset
from fontTools.ttLib import TTFont

root = Path(sys.argv[1]) if len(sys.argv) > 1 else Path('/usr/share/fonts/truetype/artifacts')
out = Path('site/fonts')
out.mkdir(parents=True, exist_ok=True)
faces = {
    'sans': ('dm-sans', 'DMSans_400Regular'),
    'bold': ('dm-sans', 'DMSans_700Bold'),
    'mono': ('dm-mono', 'DMMono_400Regular'),
    'hand': ('caveat', 'Caveat_400Regular'),
    'serif': ('fraunces', 'Fraunces_400Regular'),
    'italic': ('fraunces', 'Fraunces_400Regular_Italic'),
    'word': ('barlow-condensed', 'BarlowCondensed_400Regular'),
}
for target, (family, source) in faces.items():
    directory = root / family
    font = TTFont(directory / (source + '.ttf'))
    chars = subset.Subsetter()
    if target == 'hand':
        chars.populate(text='Explain gravity.')
    elif target == 'word':
        chars.populate(unicodes=range(32, 256))
    else:
        chars.populate(unicodes=list(range(32, 256)) + list(range(8192, 8300)) +
                       [0x2192, 0x2197, 0x2193, 0x2212, 0x03B8])
    chars.subset(font)
    font.flavor = 'woff2'
    font.save(out / (target + '.woff2'))
    shutil.copy(directory / 'OFL.txt', out / (family + '-OFL.txt'))
