import { useEffect, useRef, useState } from 'react';
import './App.css';
import { signOutUser, signIn1, signIn } from './auth/cognito'; // Import the signIn and signOut functions
import {createItem, getItem, updateItem, deleteItem, getAllItems, getAllAttributeNames, incrementMasterCount, createEntry} from './dynamoDB.js'; // Import DynamoDB functions
import StaticConstants from './StaticConstants';
import Constants from './Constants.js'
import {  signOut, getCurrentUser, confirmSignIn } from 'aws-amplify/auth';
import {getDeviceListFromS3} from './s3.js'

import {Amplify} from 'aws-amplify';

const initialForm = {
  email: '',
  password: '',
  rememberMe: true,
};

const sampleItems = [];
const WS_URL = 'ws://localhost:8080'; 

const fileVersion = '1.0.9';

Amplify.configure({
  Auth: {

    // REQUIRED only for Federated Authentication - Amazon Cognito Identity Pool ID
    identityPoolId: 'ap-south-1:f8da85c3-2182-4563-b504-7645e645cead',

    // REQUIRED - Amazon Cognito Region
    region: 'ap-south-1',

    // OPTIONAL - Amazon Cognito Federated Identity Pool Region 
    // Required only if it's different from Amazon Cognito Region
    identityPoolRegion: 'ap-south-1',

    // OPTIONAL - Amazon Cognito User Pool ID
    userPoolId: 'ap-south-1_te6J63CjU',

    // OPTIONAL - Amazon Cognito Web Client ID (26-char alphanumeric string)
    userPoolWebClientId: '2ralakfhjaihpfe0flvaj6leqa',

    //debug userpool id 59grneunpmiq7rjpoha6ak7o9u
    // userPoolWebClientId: '5se64l1rq60m6hgf8b0jegm6m',
  },
  Analytics: {
    disabled: true,
  },
});

// Amplify.configure({
//   Auth: {
//     Cognito: {
//       userPoolId: 'ap-south-1_te6J63CjU',
//       userPoolClientId: '2ralakfhjaihpfe0flvaj6leqa',
//       identityPoolId: 'ap-south-1:f8da85c3-2182-4563-b504-7645e645cead', // needed for DynamoDB access
//       loginWith: { email: true },
//       signUpVerificationMethod: 'code',
//     },
//   },
// });

const emptyItem = {
  id: '',
  name: '',
  email: '',
  status: 'Active',
};


function HomePage({ userEmail, onLogout }) {
  const loadLineDetails = () => { // Load line details from localStorage or return default values
  try {
    const stored = localStorage.getItem('lineDetails');
    if (stored) return JSON.parse(stored);
  } catch (e) {}
  return { locationId: '01', lineId: '01', batchId: '01' };
};

const loadPrinterDetails = () => { // Load printer details from localStorage or return default values
  try {
    const stored = localStorage.getItem('printerDetails');
    if (stored) return JSON.parse(stored);
  } catch (e) {}
  return { printerIp: 'localhost', printerPort: '8001' };
}
  const [items, setItems] = useState(sampleItems);
  const [deviceList, setDeviceList] = useState([])
  const [form, setForm] = useState(emptyItem);
  const [editingId, setEditingId] = useState(null);
  const [selectedDevice, setSelectedDevice] = useState('');
  const [raylogicId, setRaylogicId] = useState('');
  let [locationId, setLocationId] = useState(() => loadLineDetails().locationId);
  let [lineId, setLineId] = useState(() => loadLineDetails().lineId);
  let [batchId, setBatchId] = useState(() => loadLineDetails().batchId);
  const [macId, setMacId] = useState('');
  const [hasMacId, setHasMacId] = useState(false);
  const [printerIp, setPrinterIp] = useState(() => loadPrinterDetails().printerIp);
  const [printerPort, setPrinterPort] = useState(() => loadPrinterDetails().printerPort);
  const [serialNumber, setSerialNumber] = useState('');
  const [firmware1, setFirmware1] = useState('1.00');
  const [hardwareVersion, setHardwareVersion] = useState('1.00');

  useEffect(() => {
    localStorage.setItem('lineDetails', JSON.stringify({locationId, lineId, batchId}));
  }, [locationId, lineId, batchId]);

  useEffect(() => {
    localStorage.setItem('printerDetails', JSON.stringify({printerIp, printerPort}));
  }, [printerIp, printerPort]);

  useEffect(() => {
    getDeviceListFromS3().then(data => {
      let s3DeviceList = JSON.parse(data)['DeviceList'] 
      setDeviceList(s3DeviceList)
      setSelectedDevice(s3DeviceList[0]?.id)
    })
  }, [])

  const checkPrinterConnection = () => {
    return new Promise((resolve, reject) => {
      if (!printerIp || !printerPort) {
      alert('Please fill in all printer details.');
      reject(false);
    }

    fetch(`http://${printerIp}:${printerPort}/`, { method: 'GET' })
      .then((response) => {
        if (!response.ok) {
          throw new Error('Printer is not reachable');
        }
        resolve(true);
      })
      .catch((error) => {
        console.log('Error checking printer connection:', error);
        alert('Printer service is not reachable. Please check the IP and port.');
        reject(false);
      });
      })
  }

  const handleGetSerialNumber = async () => {
    try{
    if(!await checkPrinterConnection()) {
      return;
    }

    if (!locationId || !lineId || !batchId) {
      alert('Please fill in all fields.');
      return;
    }

    if (!/^\d+$/.test(locationId) || !/^\d+$/.test(lineId) || !/^\d+$/.test(batchId)) {
      alert('All fields must be numeric.');
      return;
    }

    if(locationId.length != 2) {
      locationId = locationId.padStart(2, '0'); // Pad with leading zero if less than 2 digits
    }
    if(lineId.length != 2) {
      lineId = lineId.padStart(2, '0');
    }
    if(batchId.length != 2) {
      batchId = batchId.padStart(2, '0');
    }

    if(locationId < 0 || locationId > 99 || lineId < 0 || lineId > 99 || batchId < 0 || batchId > 99) {
      alert('All fields must be between 00 and 99.');
      return;
    }

    if (!selectedDevice) {
      alert('Please select a device.');
      return;
    }
    setSerialNumber('0'); // Clear the serial number before generating a new one
    // let newCount = await incrementMasterCount(selectedDevice)
    // let serialNumber = `${9000}${locationId}${lineId}${batchId}`;
    // let modalPrefix = deviceList.find(device => device.id === selectedDevice)?.modelPrefix || ''; // Get the modelPrefix for the selected device
    // modalPrefix =  Number(modalPrefix) + newCount                                                           // Add the new count to the model prefix
    // serialNumber += modalPrefix;                                                                            // Append the modelPrefix to the serial number
    // setSerialNumber(serialNumber);                                                                          // Update the serial number state
    // await createEntry(`${selectedDevice}_Device`, serialNumber, Math.floor(Date.now() / 1000))           // Create a new entry in the DynamoDB table for the generated serial number
    } catch(e){}
  };

  const sendDummyPrintCommand = () => {
    
    const dummyData = `sno=9000010101&macId=AA:BB:CC:DD:EE:FF&modelNo=1&modelName=KC6-RS485&firm1=1.00&hwVer=1.00&date=01-11-2026`
    
    const printerCmd = '*PX=' + dummyData;
//barcode_data: x , y , type, hight , readable, rotation, narrow, width 
    const printJson = {
      "labelSize": {"width": '45', "height": '15'},
      "line":[["15","0","20","0","2","0","Times New Roman", "F/W: 1.00: 1.00: 10-26"], 
            ["15","24","20","0","2","0","Times New Roman", "MAC: AA:BB:CC:DD:EE:FF"],
            ["15","48","20","0","2","0","Times New Roman", "SERIAL: 9000010101"]
      ],
      "barcode":[["15","70","128","30","0","0","2","1","9000010101"]],
      "qr": [["255","0","H","2","A","0","M2","S7","Model:Test FW:1.00 MFG:25-11-2026 SN:12345678 MAC:112233445566"]]
    }

    console.log('print', printJson)

    // let printUrl = `http://${printerIp}:${printerPort}/` + printerCmd;
    let printUrl = `http://${printerIp}:${printerPort}/*PY`;

    console.log('Sending dummy print command to:', printUrl);
    fetch(printUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(printJson)
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error('Network response was not ok');
        }
        // return response.json();
      })
      .catch((error) => {
        console.log('Error sending print command:', error);
      });
  }

  const replaceValueInJson = (json, label, data) => {
  const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pattern = new RegExp(`\\b${escaped}\\b`, 'g');

  return JSON.parse(
    JSON.stringify(json, (key, value) =>
      typeof value === 'string' ? value.replace(pattern, () => String(data)) : value
    )
  );
};

  function getPrintJson(){
    const templateNo = deviceList.find(f => f.id == selectedDevice)?.template
      const date = String(new Date().getDate()).padStart(2, '0');
      const month = String(new Date().getMonth() + 1).padStart(2, '0'); // months are 0-based
      const year = String(new Date().getFullYear());
    let printJson = Constants[`Template${templateNo}`]
    printJson = replaceValueInJson(printJson, 'firmware', firmware1)
    printJson = replaceValueInJson(printJson, 'hardware', hardwareVersion)
    printJson = replaceValueInJson(printJson, 'mac', macId)
    printJson = replaceValueInJson(printJson, 'serial', serialNumber)
    printJson = replaceValueInJson(printJson, 'model', selectedDevice)
    printJson = replaceValueInJson(printJson, 'mm-yyyy', `${month}-${year}`)
    printJson = replaceValueInJson(printJson, 'dd-mm-yyyy', `${date}-${month}-${year}`)
    return printJson
  }

  const isValidFirmwareVersion = (value) =>
  typeof value === 'string' && /^\d+\.\d{2}$/.test(value);

  const isValidMac = (value) =>
  typeof value === 'string' &&
  /^[0-9A-F]{2}([:-])(?:[0-9A-F]{2}\1){4}[0-9A-F]{2}$/i.test(value);

  const sendPrintCommand = (serialNumber, printerIp, printerPort, hasMacId, macId) => {
    const date = `${new Date().getMonth() + 1}-${new Date().getFullYear()}`;

    if(!printerIp || !printerPort){
      alert("Please enter valid Ip or port")
      return
    }

    if(!!macId && !isValidMac(macId)){
      alert("Please enter valid Mac Id.")
      return
    }

    if(!firmware1){
      alert('Please enter Firmware version.');
      return
    }
    if(!hardwareVersion){
      alert('Please enter Hardware version.');
      return
    }

    if(!isValidFirmwareVersion(firmware1)){
      alert("Please enter valid firmware version.")
      return
    }

    if(!isValidFirmwareVersion(hardwareVersion)){
      alert("Please enter valid hardware version.")
      return
    }

    const printUrl = `http://${printerIp}:${printerPort}/*PY`;
   //linedata :int x, int y, int fontheight,int rotation, int fontstyle, int fontunderline,string szFaceName, string content
   //barcode_data: x , y , type, hight , readable, rotation, narrow, width  
    const printJson = getPrintJson()
    // {
    //   "labelSize": {"width": '45', "height": '15'},
    //   "line":[
    //         ["15","0","20","0","2","0","Times New Roman", `F/W: ${firmware1}: ${hardwareVersion}: ${date}`], 
    //         ["15","24","20","0","2","0","Times New Roman", `MAC: ${macId}`],
    //         ["15","48","20","0","2","0","Times New Roman", `SERIAL: ${serialNumber}`]
    //       ],
    //   "barcode":[["15","70","128","30","0","0","2","1",`${serialNumber}`]],
    //   // "qr": [["255","0","H","2","A","0","M2","S7",`Model:Test FW:1.00 MFG:25-11-2026 SN:${serialNumber} MAC:${macId}`]]
    // }

    if(!macId){
      // Remove the MAC line from the printJson if macId is not provided
      printJson.line = printJson.line.filter(line => !line[7].includes('MAC:'));
    }
    
    fetch(printUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      }, 
      body: JSON.stringify(printJson)
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error('Network response was not ok');
        }
        // return response.json();
      })
      .catch((error) => {
        console.log('Error sending print command:', error);
      });
  }

  const handlePrint = () => {
    const nextSerialNumber = serialNumber 
    setSerialNumber(nextSerialNumber);
    sendPrintCommand(nextSerialNumber, printerIp, printerPort, hasMacId, macId);
  };
  return (
    <div className="home-page">
      <div className="home-shell">
        <header className="topbar">
          <div>
            <div className="brand">Raylogic v {fileVersion}</div>
          </div>
          
          <button type="button" className="logout-button" onClick={onLogout}>
            Log out
          </button>
        </header>

        <main className="home-content">

          <section className="serial-panel">
            <div className="serial-header">
              <h2>Printer Details</h2>
            </div>

            <div className="printer-fields">
                  <label className="serial-input-group">
                    <span>Printer IP</span>
                    <input
                      type="text"
                      value={printerIp}
                      onChange={(event) => setPrinterIp(event.target.value)}
                      placeholder="192.168.1.101"
                    />
                  </label>

                  <label className="serial-input-group">
                    <span>Port Number</span>
                    <input
                      type="text"
                      value={printerPort}
                      onChange={(event) => setPrinterPort(event.target.value)}
                      placeholder="8001"
                    />
                  </label>
                </div>

            <div className="serial-header">
              <h2>Serial Number</h2>
            </div>

            <div className="serial-controls">
              <div className="serial-metadata-grid">
              <label className="serial-select-group">
                <span>Select Device</span>
                <select value={selectedDevice} onChange={(event) => setSelectedDevice(event.target.value)}>
                  {deviceList?.map((device) => (
                    <option key={device.id} value={device.id}>
                      {device.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="serial-input-group">
                  <span>Size</span>
                  <input
                    type="text"
                    value={Constants[`Template${deviceList.find(f => f.id == selectedDevice)?.template}`]?.labelSize?.width + ' x ' + Constants[`Template${deviceList.find(f => f.id == selectedDevice)?.template}`]?.labelSize?.height}
                    disabled
                  />
                </label>
          </div>
             
              <div className="serial-metadata-grid">
                <label className="serial-input-group">
                  <span>Raylogic Id</span>
                  <input
                    type="text"
                    value={'9000'}
                    disabled
                  />
                </label>

                <label className="serial-input-group">
                  <span>Location Id</span>
                  <input
                    type="number"
                    value={locationId}
                    onChange={(event) => setLocationId(event.target.value)}
                    placeholder="00"
                  />
                </label>

                <label className="serial-input-group">
                  <span>Line Id</span>
                  <input
                    type="number"
                    value={lineId}
                    onChange={(event) => setLineId(event.target.value)}
                    placeholder="00"
                  />
                </label>

                <label className="serial-input-group">
                  <span>Batch Id</span>
                  <input
                    type="number"
                    value={batchId}
                    onChange={(event) => setBatchId(event.target.value)}
                    placeholder="00"
                  />
                </label>
              </div>

              <button type="button" className="primary-button" onClick={handleGetSerialNumber}>
                Get Serial Number
              </button>
            </div>

            {serialNumber ? (
              <div className="serial-output">
                <span>Generated serial</span>
                <strong>{serialNumber}</strong>

                {/*<div className="printer-fields">
                  <label className="serial-input-group">
                    <span>Printer IP</span>
                    <input
                      type="text"
                      value={printerIp}
                      onChange={(event) => setPrinterIp(event.target.value)}
                      placeholder="192.168.1.101"
                    />
                  </label>

                  <label className="serial-input-group">
                    <span>Port Number</span>
                    <input
                      type="text"
                      value={printerPort}
                      onChange={(event) => setPrinterPort(event.target.value)}
                      placeholder="8001"
                    />
                  </label>
                </div>
                 <label className="checkbox-row mac-toggle">
                <input
                  type="checkbox"
                  checked={hasMacId}
                  onChange={(event) => setHasMacId(event.target.checked)}
                />
                <span>Has Mac Address</span>
              </label> */}

              {/* {hasMacId ? ( */}
                <label className="serial-input-group">
                  <span>Enter Mac Address</span>
                  <input
                    type="text"
                    value={macId}
                    onChange={(event) => setMacId(event.target.value)}
                    placeholder="AA:BB:CC:DD:EE:FF"
                  />
                </label>
              {/* ) : null} */}
<div className="printer-fields">
                  <label className="serial-input-group">
                    <span>Firmware 1</span>
                    <input
                      type="text"
                      value={firmware1}
                      onChange={(event) => setFirmware1(event.target.value)}
                      placeholder="1.00"
                    />
                  </label>

                   <label className="serial-input-group">
                    <span>Hardware Version</span>
                    <input
                      type="text"
                      value={hardwareVersion}
                      onChange={(event) => setHardwareVersion(event.target.value)}
                      placeholder="1.00"
                    />
                  </label>
                </div>


                {/* <button type="button" className="secondary-button print-button" onClick={handlePrint}>
                  Print
                </button> */}
                <button type="button" className="secondary-button" onClick={handlePrint}>
                  Print
                </button>
              </div>
            ) : null}
          </section>
        </main>
      </div>
    </div>
  );
}

function App() {
  const getUserDetailsFromLocalStorage = () => {
    const userDetails = localStorage.getItem('userDetails');
    return userDetails ? JSON.parse(userDetails) : null;
  };

  const [formData, setFormData] = useState(initialForm);
  const [isLoggedIn, setIsLoggedIn] = useState(!!getUserDetailsFromLocalStorage());

  // const [formData, setFormData] = useState(initialForm);
  // const [isLoggedIn, setIsLoggedIn] = useState(false);


 

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async(event) => {
    event.preventDefault();
    
    signIn(formData.email, formData.password)
      .then((userDetails) => {
        setIsLoggedIn(true);
        console.log('Sign-in successful:', userDetails);
        localStorage.setItem("userDetails", JSON.stringify(userDetails));
      })
      .catch((err) => {
        console.log('Sign-in error:', err);
        alert('Sign-in failed. Please check your credentials.');
      });
    };

  const handleLogout = async () => {
    try {
      await signOutUser();
    } finally {
      setIsLoggedIn(false);
      setFormData(initialForm);
    }
  };

  if (isLoggedIn) {
    return <HomePage userEmail={formData.email} onLogout={handleLogout} />;
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="brand">Raylogic v {fileVersion}</div>
        <h1>Welcome back</h1>
        <p className="subtitle">Sign in to continue to your dashboard.</p>

        <form className="login-form" onSubmit={handleSubmit}>
          <label className="input-group">
            <span>Email address</span>
            <input
              type="text"
              name="email"
              placeholder="you@example.com"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </label>

          <label className="input-group">
            <span>Password</span>
            <input
              type="text"
              name="password"
              placeholder="Enter your password"
              value={formData.password}
              onChange={handleChange}
              required
            />
          </label>

          <button type="submit" className="primary-button">
            Sign in
          </button>
        </form>
      </div>
    </div>
  );
}

export default App;
