FROM node:22

# root folder
WORKDIR /app

# root wali package.json and package.lock.json
COPY package*.json ./
RUN npm ci

# service me auth wali package.json and package.lock.json
COPY ./services/auth/package*.json ./services/auth/
RUN cd services/auth && npm ci

# copy whole auth and shared folder
COPY services/auth ./services/auth
COPY shared ./shared

# main working dir jo run hoyegi
WORKDIR /app/services/auth

EXPOSE 8001

CMD [ "npm","start" ]