#!/bin/bash
pm2 stop all
pm2 delete all
cd /home/ubuntu/Gaurdian-node/
rm -r node_modules
cd /home/ubuntu/
rm -rf Gaurdian-node-$(date + "%Y")*.zip
zip -r Gaurdian-node-$(date +"%Y-%m-%d::%H:%M:%S").zip Gaurdian-node/
rm -rf Gaurdian-node
