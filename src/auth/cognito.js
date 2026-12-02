// auth/cognito.js
import {
  CognitoUserPool,
  CognitoUser,
  AuthenticationDetails,
} from 'amazon-cognito-identity-js';
// import { signIn, signOut, getCurrentUser, confirmSignIn } from 'aws-amplify/auth';

var AWS = require("aws-sdk");

const cognitoRegion = 'ap-south-1';
const cognitoUserPoolId = 'ap-south-1_te6J63CjU';
const cognitoIdentityPoolId = 'ap-south-1:f8da85c3-2182-4563-b504-7645e645cead';
const cognitoProviderName = `cognito-idp.${cognitoRegion}.amazonaws.com/${cognitoUserPoolId}`;

const poolData = {
  UserPoolId: cognitoUserPoolId,
  ClientId: '2ralakfhjaihpfe0flvaj6leqa',
};

const userPool = new CognitoUserPool(poolData);

function setIdentityCredentials(idToken) {
  AWS.config.region = cognitoRegion;
  AWS.config.credentials = new AWS.CognitoIdentityCredentials({
    IdentityPoolId: cognitoIdentityPoolId,
    Logins: {
      [cognitoProviderName]: idToken,
    },
  });

  return new Promise((resolve, reject) => {
    AWS.config.credentials.refresh((err) => {
      if (err) {
        reject(err);
        return;
      }
      resolve(AWS.config.credentials);
    });
  });
}

export function ensureAWSCredentials() {
  const existingCredentials = AWS.config.credentials;
  if (existingCredentials && existingCredentials.accessKeyId && existingCredentials.secretAccessKey) {
    if (typeof existingCredentials.needsRefresh !== 'function' || !existingCredentials.needsRefresh()) {
      return Promise.resolve(existingCredentials);
    }
  }

  const user = userPool.getCurrentUser();
  if (!user) {
    return Promise.reject(new Error('No signed-in Cognito user'));
  }

  return new Promise((resolve, reject) => {
    user.getSession((err, session) => {
      if (err || !session || !session.isValid()) {
        reject(err || new Error('Cognito session expired'));
        return;
      }

      setIdentityCredentials(session.getIdToken().getJwtToken())
        .then(resolve)
        .catch(reject);
    });
  });
}

export function signIn(email, password) {
  const user = new CognitoUser({ Username: email, Pool: userPool });
  const authDetails = new AuthenticationDetails({
    Username: email,
    Password: password,
  });

  return new Promise((resolve, reject) => {
    user.authenticateUser(authDetails, {
      onSuccess: async (session) => {
        try {
          const idToken = session.getIdToken().getJwtToken();
          const accessToken = session.getAccessToken().getJwtToken();
          const refreshToken = session.getRefreshToken().getToken();

          await setIdentityCredentials(idToken);

          resolve({
            idToken,
            accessToken,
            refreshToken,
          });
        } catch (err) {
          reject(err);
        }
      },
      onFailure: (err) => reject(err),
    });
  });
}

export function signIn1(username, password) {
  return signIn(username, password).then((userDetails) => {
    console.log('awsSignIn success: ' + JSON.stringify(userDetails));
    return userDetails;
  });
}

export function getCurrentSession() {
  const user = userPool.getCurrentUser();
  if (!user) return Promise.reject(new Error('No user'));

  return new Promise((resolve, reject) => {
    user.getSession((err, session) => {
      if (err) return reject(err);
      if (!session.isValid()) return reject(new Error('Session expired'));
      resolve({
        idToken: session.getIdToken().getJwtToken(),
        user: session.getIdToken().payload,
      });
    });
  });
}

export function signOutUser() {
  const user = userPool.getCurrentUser();

  if (user) {
    user.signOut();
  }

  if (AWS && AWS.config) {
    AWS.config.credentials = null;
  }

  return Promise.resolve();
}