python3 gen/mix4.py && ffmpeg -v error -y -i gen/pre4.wav -af "volume=2dB,alimiter=limit=0.84:level=false:attack=3:release=60" -ar 48000 -t 30 public/mix4.wav
for s in "0 5" "5 3" "8 3" "11 4.5" "16 2" "18 2" "20 6" "26 4" "0 30"; do set -- $s; echo "$s $(ffmpeg -hide_banner -ss $1 -t $2 -i public/mix4.wav -af ebur128=peak=true -f null - 2>&1 | grep -E '^ +(I|Peak):' | tr -d '\n')"; done
