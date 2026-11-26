FROM node

# root folder
WORKDIR /app

# root wali package.json and package.lock.json
COPY package*.json ./
RUN npm install

# service me billing wali package.json and package.lock.json
COPY ./services/billing/package*.json ./services/billing/
RUN cd services/billing && npm install

# copy whole billing and shared folder
COPY services/billing ./services/billing
COPY shared ./shared

# main working dir jo run hoyegi
WORKDIR /app/services/billing

EXPOSE 8004

CMD [ "npm","start" ]