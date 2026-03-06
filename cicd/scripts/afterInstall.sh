#!/bin/bash
cd /home/ubuntu/Gaurdian-node
npm install

# Copy source files to DEVELOPMENT environment
if [ "$DEPLOYMENT_GROUP_NAME" == "Gaurdian-dev-group" ]; then
pm2 start ../node_services/Gaurdian-dev.json
fi

# Copy source files to STAGING environment
if [ "$DEPLOYMENT_GROUP_NAME" == "Gaurdian-staging-group" ]; then
pm2 start ../node_services/Gaurdian-staging.json

fi
# Copy source files to PRODUCTION environment
if [ "$DEPLOYMENT_GROUP_NAME" == "Gaurdian-production-group" ]; then
pm2 start ../node_services/Gaurdian-production.json
fi
