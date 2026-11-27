// import React, { useState } from 'react';

// export default function SerialPortWeb() {
//   const [port, setPort] = useState(null);
//   const [receivedData, setReceivedData] = useState('');

//   const connectSerial = async () => {
//     if (!('serial' in navigator)) {
//       alert('Web Serial API is not supported in this browser.');
//       return;
//     }

//     try {
//       // Prompt user to select a serial port
//       const selectedPort = await navigator.serial.requestPort();
//       await selectedPort.open({ baudRate: 9600 });
//       setPort(selectedPort);

//       // Start reading incoming data
//       readSerialData(selectedPort);
//     } catch (err) {
//       console.error('Error connecting to serial port:', err);
//     }
//   };

//   const readSerialData = async (activePort) => {
//     const textDecoder = new TextDecoderStream();
//     activePort.readable.pipeTo(textDecoder.writable);
//     const reader = textDecoder.readable.getReader();

//     try {
//       while (true) {
//         const { value, done } = await reader.read();
//         if (done) break;
//         if (value) setReceivedData((prev) => prev + value);
//       }
//     } catch (error) {
//       console.error('Read error:', error);
//     } finally {
//       reader.releaseLock();
//     }
//   };

//   const sendData = async (text) => {
//     if (!port || !port.writable) return;
//     const textEncoder = new TextEncoderStream();
//     const writableStreamClosed = textEncoder.readable.pipeTo(port.writable);
//     const writer = textEncoder.writable.getWriter();

//     await writer.write(text);
//     writer.close();
//     await writableStreamClosed;
//   };

//   return (
//     <div>
//       <button onClick={connectSerial}>Connect USB Serial</button>
//       <button onClick={() => sendData('HELLO\n')} disabled={!port}>
//         Send Data
//       </button>
//       <pre>{receivedData}</pre>
//     </div>
//   );
// }

import React, { useState } from 'react';

export default function UsbSerialConnect() {
  const [port, setPort] = useState(null);
  const [receivedData, setReceivedData] = useState('');

  const connectUsb = async () => {
    if (!('serial' in navigator)) {
      alert('Web Serial API is not supported in this browser.');
      return;
    }

    try {
      // 1. Prompt user to select a USB port
      const selectedPort = await navigator.serial.requestPort();
      
      // 2. Open the port with matching hardware baudRate
      await selectedPort.open({ baudRate: 9600 });
      setPort(selectedPort);

      // 3. Read incoming data
      const textDecoder = new TextDecoderStream();
      selectedPort.readable.pipeTo(textDecoder.writable);
      const reader = textDecoder.readable.getReader();

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        if (value) setReceivedData((prev) => prev + value);
      }
    } catch (err) {
      console.error('USB Connection error:', err);
    }
  };

  return (
    <div>
      <button onClick={connectUsb}>Connect USB Device</button>
      <pre>{receivedData}</pre>
    </div>
  );
}
