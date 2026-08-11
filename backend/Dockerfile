FROM node:20-alpine

# Install Python 3 and ML runtime packages
RUN apk add --no-cache python3 py3-pip py3-scikit-learn py3-pandas py3-numpy py3-joblib

WORKDIR /app

# Copy package descriptors
COPY package*.json ./

# Install node dependencies
RUN npm install --production

# Copy application source code
COPY . .

# Expose API port
EXPOSE 5000

# Environment defaults
ENV PORT=5000
ENV NODE_ENV=production

# Start Express server
CMD ["npm", "start"]
