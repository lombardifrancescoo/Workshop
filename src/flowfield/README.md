Sistema particellare GPGPU "flow field" adattato da https://github.com/niccolofanton/particles-shaders
(a sua volta basato sulla lezione "GPGPU Flow Field Particles Shader" di Three.js Journey, Bruno Simon).
Gli shader `*.glsl` sono quelli del repository originale (nomi file cambiati). `simplexNoise4d.glsl`:
Ian McEwan / Stefan Gustavson, ashima/webgl-noise, licenza MIT. Il repository originale non dichiara una licenza.
Cambia solo la sorgente delle forme: invece di immagini / PLY / testo, i punti di arrivo sono le celle delle sagome
rilevate dalla webcam (vedi `../flowfield.js`).
