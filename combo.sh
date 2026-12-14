set -e
python combo_music.py
ffmpeg -loglevel error -y -loop 1 -t 2 -framerate 30 -i Equipo-Jabad.png -framerate 30 -i /tmp/jabad/%04d.jpg -i /tmp/jabad/combo.wav -filter_complex "[0:v]scale=1280:720,setsar=1,format=yuv420p[a];[1:v]format=yuv420p,setsar=1,split[b][r];[r]crop=960:540:160:90,scale=1280:720,setsar=1,setpts=2*PTS,fps=30,drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf:text='REPETICIÓN   × 0.5':x=34:y=30:fontsize=22:fontcolor=white:box=1:boxcolor=black@0.65:boxborderw=10[c];[a][b][c]concat=n=3:v=1:a=0,fade=t=out:st=8.88:d=0.3[v]" -map '[v]' -map 2:a -c:v libx264 -preset veryfast -crf 17 -c:a aac -movflags +faststart Rabbis-Jabad.mp4
ffprobe -v error -show_entries stream=duration,codec_name,width,height Rabbis-Jabad.mp4
