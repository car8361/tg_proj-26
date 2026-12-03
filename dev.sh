  cd ./frontend
  npm run dev < /dev/null &
  cd ..
  docker start pg-tg2
  cd ./http-server
  npm run start:dev < /dev/null &
wait
