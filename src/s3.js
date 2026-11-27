
var AmazonCognitoIdentity = require("amazon-cognito-identity-js");
var AWS = require("aws-sdk");

async function getS3Object() {
    const credentials = AWS.config.credentials;
    return Promise.resolve(new AWS.S3({
        credentials: credentials,
        signatureVersion: "v4",
        region: "ap-south-1"
    }));

}

function getDeviceListFromS3(){
    return new Promise( async(resolve, reject) => {
        let s3 = await getS3Object();

        var paramsForUserBucket = {
            Bucket: 'bucketglobal',
            Key: "serialnumber_models/deviceList.json",
            ResponseCacheControl: "no-cache"
        };
        // console.log('paramsForUserBucket', paramsForUserBucket)
        s3.getObject(paramsForUserBucket, function (err, data) {
            if (err) {
                reject(err);
                // reject(Constants.MESSAGE_NO_JSON_S3)
            } else {
                try {
                    let deviceList = data.Body.toString("utf-8");//JSON.parse(data.Body.toString('utf-8'))
                    resolve(deviceList);
                } catch (error) {
                    reject("Empty");
                }

            }
        });
    });
}

export {getDeviceListFromS3}