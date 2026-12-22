set -e
O=../../entrega-3-estilos; M=../audio/mix.wav
E="-c:v libx264 -preset veryfast -pix_fmt yuv420p -r 30 -c:a aac -b:a 256k -movflags +faststart -t 73"
t(){ echo "[$1:v]trim=start_frame=$2:end_frame=$3,setpts=PTS-STARTPTS[$4]"; }
ffmpeg -v error -y -i out/A.mp4 -i out/Afix.mp4 -i $M -filter_complex "[0:v]split[p][q];[p]trim=end_frame=885,setpts=PTS-STARTPTS[a];[1:v]setpts=PTS-STARTPTS[b];[q]trim=start_frame=1038,setpts=PTS-STARTPTS[c];[a][b][c]concat=n=3[v]" -map "[v]" -map 2:a $E -crf 21 -maxrate 9M -bufsize 18M $O/estilo-A-luz-de-brasa.mp4
ffmpeg -v error -y -i out/B.mp4 -i out/Bfix1.mp4 -i out/Bfix2.mp4 -i out/Bfix3.mp4 -i $M -filter_complex "[0:v]split=4[p][q][r][s];[p]trim=end_frame=147,setpts=PTS-STARTPTS[a];[q]trim=start_frame=168:end_frame=825,setpts=PTS-STARTPTS[c];[r]trim=start_frame=918:end_frame=2085,setpts=PTS-STARTPTS[e];[s]trim=start_frame=2130,setpts=PTS-STARTPTS[h];[1:v]setpts=PTS-STARTPTS[b];[2:v]setpts=PTS-STARTPTS[d];[3:v]setpts=PTS-STARTPTS[f];[a][b][c][d][e][f][h]concat=n=7[v]" -map "[v]" -map 4:a $E -crf 18 -maxrate 9M -bufsize 18M $O/estilo-B-desenho-animado.mp4
ffmpeg -v error -y -i out/C.mp4 -i $M -map 0:v -map 1:a $E -crf 19 -maxrate 9M -bufsize 18M $O/estilo-C-miniatura-3d.mp4
echo PRONTO
