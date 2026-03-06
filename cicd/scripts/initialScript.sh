#!/bin/bash
apt-get update
apt-get install -y zip
yarn

# pretest for eslint
export NODE_OPTIONS="--max-old-space-size=4096"
yarn pretest
if [ $? -eq 0 ]; then
	echo "Eslint test OK"
else
	echo "Eslint test FAIL"
	exit 1
fi

########### execute for finding security issues ###########
git clone https://github.com/awslabs/git-secrets
cd git-secrets
make install
cd ../
git secrets --install

# Add support for AWS secret scan
git secrets --register-aws

# Add patterns
git secrets --add -l 'API_KEY:'
git secrets --add -l '"API_KEY":'
git secrets --add -l 'JWT_SECRET:'
git secrets --add -l '"JWT_SECRET":'
git secrets --add -l 'MONGO_URL:'
git secrets --add -l '"MONGO_URL":'
git secrets --add -l 'AWS_SES_REGION:'
git secrets --add -l '"AWS_SES_REGION":'
git secrets --add -l 'AWS_S3_LINK:'
git secrets --add -l '"AWS_S3_LINK":'
git secrets --add -l 'AWS_BUCKET:'
git secrets --add -l '"AWS_BUCKET":'
git secrets --add -l 'SERVERKEY:'
git secrets --add -l '"SERVERKEY":'

git secrets --add -l 'AKIA[0-9A-Z]{20}:'
git secrets --add -l '"AKIA[0-9A-Z]{20}":'

git secrets --add  "'[0-9a-zA-Z@#$%^!&+.\-_:*]35,200}'"
git secrets --add  '"[0-9a-zA-Z@#$%^!&+.\-_:*]{35,200}"'
git secrets --add  '[0-9a-zA-Z@#$%^!&+.\-_:*]{35,200}'

git secrets --add --allowed 'src/i18n/de/common.json:.*'
git secrets --add --allowed 'src/i18n/en/common.json:.*'
git secrets --add --allowed 'src/i18n/de/tournaments.json:.*'
git secrets --add --allowed 'src/i18n/en/tournaments.json:.*'
git secrets --add --allowed 'src/helpers/response.ts:.*'
git secrets --add --allowed 'src/v1/auth/auth.service.ts:.*'
git secrets --add --allowed 'src/v1/auth/auth.controller.ts:.*'
git secrets --add --allowed 'src/config/config.ts:.*'
git secrets --add --allowed 'tsconfig.json:.*'
git secrets --add --allowed 'bitbucket-pipelines.yml:.*'
git secrets --add --allowed 'tsconfig.build.tsbuildinfo:.*'
git secrets --add --allowed 'tsconfig.tsbuildinfo:.*'


git secrets --add -a 'add'

# Scan the latest git push
git secrets --scan
if [ $? -eq 0 ]; then
	echo "git secrets --scan OK"
else
	echo "git secrets --scan FAIL"
	exit 1
fi
########### ends here ##########

rm -rf git-secrets
rm -rf node_modules
rm -rf logs
mkdir uploads
zip -r latest *
