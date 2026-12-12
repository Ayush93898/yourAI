FROM node:22

# root folder
WORKDIR /app

# root wali package.json and package.lock.json
COPY package*.json ./
RUN npm ci

# gateway wali package.json and package.lock.json
COPY ./gateway/package*.json ./gateway/
RUN cd gateway && npm ci

# copy whole gateway and shared folder
COPY gateway ./gateway
COPY shared ./shared

# main working dir jo run hoyegi
WORKDIR /app/gateway

EXPOSE 8000

CMD [ "npm","start" ]