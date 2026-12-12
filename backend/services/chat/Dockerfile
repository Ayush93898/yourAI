FROM node:22

# root folder
WORKDIR /app

# root wali package.json and package.lock.json
COPY package*.json ./
RUN npm ci

# service me chat wali package.json and package.lock.json
COPY ./services/chat/package*.json ./services/chat/
RUN cd services/chat && npm ci

# copy whole chat and shared folder
COPY services/chat ./services/chat
COPY shared ./shared

# main working dir jo run hoyegi
WORKDIR /app/services/chat

EXPOSE 8002

CMD [ "npm","start" ]