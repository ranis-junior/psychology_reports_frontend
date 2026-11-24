#!/bin/bash
#docker rm $(docker ps -qa)
#docker rmi $(docker images -q)
docker build --build-arg VITE_GOOGLE_API_KEY --build-arg VITE_GOOGLE_SEARCH_ENGINE_ID -t ranishot/psychology_reports_front_end:latest .
#docker run -d -p 80:80 ranishot/psychology_reports_front_end:latest
