import { fetchAuthSession } from 'aws-amplify/auth';
import { ensureAWSCredentials } from './auth/cognito';

import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, GetCommand, QueryCommand } from '@aws-sdk/lib-dynamodb';
var AWS = require("aws-sdk");


const tableName = "YourTableName"; // Replace with your actual table name
const RaylogicFactoryTable = "Raylogic_Factory_Table_NonCloud"

async function getDocumentClient() {
    const credentials = await ensureAWSCredentials();
    console.log("Fetched AWS credentials:", credentials, AWS.config);
    if (!credentials || !credentials.accessKeyId || !credentials.secretAccessKey) {
        throw new Error('AWS credentials are not available. Please sign in before using DynamoDB.');
    }

    return new AWS.DynamoDB.DocumentClient({
        apiVersion: '2019-08-20',
        region: 'ap-south-1',
        credentials,
        dynamoDbCrc32: false,
    });
}

// export const getDocumentClient = async () => {
//   const { credentials } = await fetchAuthSession();
//   console.log("Fetched AWS credentials:", credentials);
//   const client = new DynamoDBClient({
//     region: 'ap-south-1',
//     credentials, 
//   });
//   return DynamoDBDocumentClient.from(client);
// };

async function createItem({ item}) {
    if (!item || typeof item !== 'object') {
        throw new Error('An item object is required.');
    }

    const documentClient = await getDocumentClient();
    return documentClient.put({
        TableName: tableName,
        Item: item,
    }).promise();
}

async function getItem({ keyName, keyValue}) {
    if (!keyName || keyValue === undefined || keyValue === null) {
        throw new Error('keyName and keyValue are required.');
    }

    const documentClient = await getDocumentClient();
    const params = {
        TableName: tableName,
        Key: { [keyName]: keyValue },
    };

    const result = await documentClient.get(params).promise();
    return result.Item;
}   

async function updateItem({ keyName, keyValue, updates}) {
    if (!keyName || keyValue === undefined || keyValue === null) {
        throw new Error('keyName and keyValue are required.');
    }
    if (!updates || typeof updates !== 'object') {
        throw new Error('updates must be a non-null object.');
    }

    const documentClient = await getDocumentClient();
    const updateExpression = `set ${Object.keys(updates).map((key, index) => `#${key} = :value${index}`).join(', ')}`;
    const expressionAttributeNames = Object.keys(updates).reduce((acc, key) => {
        acc[`#${key}`] = key;
        return acc;
    }, {});
    const expressionAttributeValues = Object.values(updates).reduce((acc, value, index) => {
        acc[`:value${index}`] = value;
        return acc;
    }, {});

    const params = {
        TableName: tableName,
        Key: { [keyName]: keyValue },
        UpdateExpression: updateExpression,
        ExpressionAttributeNames: expressionAttributeNames,
        ExpressionAttributeValues: expressionAttributeValues,
        ReturnValues: 'ALL_NEW',
    };

    const result = await documentClient.update(params).promise();
    return result.Attributes;
}

async function deleteItem({ keyName, keyValue}) {
    if (!keyName || keyValue === undefined || keyValue === null) {
        throw new Error('keyName and keyValue are required.');
    }

    const documentClient = await getDocumentClient();
    const params = {
        TableName: tableName,
        Key: { [keyName]: keyValue },
    };

    await documentClient.delete(params).promise();
}

async function getAllItems() {
    const documentClient = await getDocumentClient();
    const params = {
        TableName: tableName,
    };

    const result = await documentClient.scan(params).promise();
    return result.Items || [];
}

async function incrementMasterCount(DeviceName, by = 1) {
  const documentClient = await getDocumentClient();

  const result = await documentClient
    .update({
      TableName: RaylogicFactoryTable,
      Key: { ID: 'Master_Count', TimeStamp: 0 },
      UpdateExpression: 'SET #attr = if_not_exists(#attr, :zero) + :inc',
      ExpressionAttributeNames: { '#attr': DeviceName },
      ExpressionAttributeValues: { ':zero': 0, ':inc': by },
      ReturnValues: 'UPDATED_NEW',
    })
    .promise();

  return result.Attributes[DeviceName]; // the new value
}

async function createEntry(id, serialNumber, unixTimestamp) {
  const documentClient = await getDocumentClient();
  await documentClient
    .put({
      TableName: RaylogicFactoryTable,
      Item: { ID: id, Serial: serialNumber, TimeStamp: unixTimestamp },
      ConditionExpression: 'attribute_not_exists(#id)',
      ExpressionAttributeNames: { '#id': 'ID' },
    })
    .promise();
}

async function getAllAttributeNames() {
    console.log("getAllAttributeNames called");
    const documentClient = await getDocumentClient();
    const attributeNames = new Set();
    let lastEvaluatedKey = undefined;

    try {
        do {
            
            const result = await documentClient.scan({
                TableName: RaylogicFactoryTable,
                ExclusiveStartKey: lastEvaluatedKey,
            }).promise();
            // return result.Items || [];

            // Add all keys found in each item to our set
            if (result.Items) {
                for (const item of result.Items) {
                    Object.keys(item).forEach(key => attributeNames.add(key));
                }
            }

            // Continue scanning if the database has more pages of data
            lastEvaluatedKey = result.LastEvaluatedKey;
        } while (lastEvaluatedKey);
        
        return Array.from(attributeNames);
    } catch (error) {
        console.error("Error scanning DynamoDB table:", error);
        throw error;
    }
}

export { createItem, getItem, updateItem, deleteItem, getAllItems, getAllAttributeNames, incrementMasterCount, createEntry };
