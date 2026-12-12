FROM node:22

# root folder
WORKDIR /app

# root wali package.json and package.lock.json
COPY package*.json ./
RUN npm ci

# service me agent wali package.json and package.lock.json
COPY ./services/agent/package*.json ./services/agent/
RUN cd services/agent && npm ci

# copy whole agent and shared folder
COPY services/agent ./services/agent
COPY shared ./shared

# main working dir jo run hoyegi
WORKDIR /app/services/agent

EXPOSE 8003

CMD [ "npm","start" ]