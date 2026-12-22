set -e
O=../../entrega-3-estilos; M=../audio/mix.wav
E="-c:v libx264 -preset veryfast -pix_fmt yuv420p -r 30 -c:a aac -b:a 256k -movflags +faststart -t 73"
ffmpeg -v error -y -i out/A.mp4 -i out/Afix.mp4 -i $M -i out/Afix2.mp4 -filter_complex "[0:v]split[p][q];[p]trim=end_frame=885,setpts=PTS-STARTPTS[a];[1:v]setpts=PTS-STARTPTS[b];[q]trim=start_frame=1062,setpts=PTS-STARTPTS[c];[3:v]setpts=PTS-STARTPTS[d];[a][b][d][c]concat=n=4[v]" -map "[v]" -map 2:a $E -crf 21 -maxrate 9M -bufsize 18M $O/estilo-A-luz-de-brasa.mp4
