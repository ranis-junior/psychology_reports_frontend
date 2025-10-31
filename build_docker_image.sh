#!/bin/bash
#docker rm $(docker ps -qa)
#docker rmi $(docker images -q)
docker build -t ranishot/psychology_reports_front_end:latest .
#docker run -d -p 80:80 ranishot/psychology_reports_front_end:latest