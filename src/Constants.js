export default {
    DeviceList: [
        { id: 'KC6-RS485', name: 'KC6-RS485', modelPrefix: '10000000', modelNo: 1 },
        { id: 'KC6-KNX', name: 'KC6-KNX', modelPrefix: '10000000', modelNo: 2 },
        { id: 'KC10-RS485', name: 'KC10-RS485', modelPrefix: '10000000', modelNo: 3 },
        { id: 'KC10-KNX', name: 'KC10-KNX', modelPrefix: '10000000', modelNo: 4 },
        { id: 'KV8-RS485', name: 'KV8-RS485', modelPrefix: '10000000', modelNo: 5 },
        { id: 'KV8-KNX', name: 'KV8-KNX', modelPrefix: '10000000', modelNo: 6 },
        { id: 'KGX8-RS485', name: 'KGX8-RS485', modelPrefix: '10000000', modelNo: 7 },
        { id: 'KGX8-KNX', name: 'KGX8-KNX', modelPrefix: '10000000', modelNo: 8 },
        { id: 'CP-KG-RS485', name: 'CP-KG-RS485', modelPrefix: '10000000', modelNo: 9 },
        { id: 'CP-KG-KNX', name: 'CP-KG-KNX', modelPrefix: '10000000', modelNo: 10 },
        { id: 'CP-KV-RS485', name: 'CP-KV-RS485', modelPrefix: '10000000', modelNo: 11 },
        { id: 'CP-KV-KNX', name: 'CP-KV-KNX', modelPrefix: '10000000', modelNo: 12 },

        { id: 'D2-RE', name: 'D2-RE', modelPrefix: '10000000', modelNo: 20 },
        { id: 'D2-LE', name: 'D2-LE', modelPrefix: '10000000', modelNo: 21 },
        { id: 'D2-FN', name: 'D2-FN', modelPrefix: '10000000', modelNo: 22 },
        { id: 'MPX-600', name: 'MPX-600', modelPrefix: '10000000', modelNo: 23 },
        { id: 'LDX-405-KNX', name: 'LDX-405-KNX', modelPrefix: '10000000', modelNo: 24 },
        { id: 'GO-HUB', name: 'GO-HUB', modelPrefix: '10000000', modelNo: 26 },
        { id: 'RCU-1624', name: 'RCU-1624', modelPrefix: '10000000', modelNo: 30 },
        { id: 'RCU-1010', name: 'RCU-1010', modelPrefix: '10000000', modelNo: 31 },
        { id: 'IO-8', name: 'IO-8', modelPrefix: '10000000', modelNo: 32 },

        { id: 'ACC-MSC1', name: 'ACC-MSC1', modelPrefix: '10000000', modelNo: 0 },
        { id: 'ACC-MSC2', name: 'ACC-MSC2', modelPrefix: '10000000', modelNo: 0 },
        
        { id: 'DIN-MSC1', name: 'DIN-MSC1', modelPrefix: '10000000', modelNo: 0 },
        { id: 'DIN-MSC2', name: 'DIN-MSC2', modelPrefix: '10000000', modelNo: 0 },
        
        { id: 'KP-MSC1', name: 'KP-MSC1', modelPrefix: '10000000', modelNo: 0 },
        { id: 'KP-MSC2', name: 'KP-MSC2', modelPrefix: '10000000',modelNo: 0 },
        
        { id: 'P1', name: 'P1', modelPrefix: '10000000', modelNo: 0 },
        { id: 'P2', name: 'P2', modelPrefix: '10000000', modelNo: 0 },
        { id: 'P3', name: 'P3', modelPrefix: '10000000', modelNo: 0 },
        { id: 'P4', name: 'P4', modelPrefix: '10000000', modelNo: 0 },
        
        
    ],
    Template1:{
      "labelSize": {"width": '45', "height": '15'},
      "line":[["15","0","20","0","2","0","Times New Roman", "F/W: firmware: hardware: mm-yyyy"], 
            ["15","24","20","0","2","0","Times New Roman", `MAC: mac`],
            ["15","48","20","0","2","0","Times New Roman", `SERIAL: serial`],
            ["210", "-5", "27", "0", "2", "0", "Times New Roman", "model"]
      ],
      "barcode":[["15","70","128","30","0","0","2","1", "serial"]],
    //   "qr": [["255","0","H","2","A","0","M2","S7",`Model:model FW:firmware MFG:dd-mm-yyyy SN:serial MAC:mac`]]
    },
    Template2:{
        "labelSize":{"width":"50","height":"25"},
        "line":[
        ["10","0"  ,"40","0","2","1","Times New Roman","model"],
        ["180","10" ,"20","0","2","0","Arial","HW-Ver:hardware | FW-Ver: firmware"],
        ["10","40" ,"25","0","0","0","Tahoma","SN:serial"],
        ["10","60" ,"25","0","0","0","Tahoma","MAC: mac"],
        ["10","80","25","0","0","0","Tahoma","MADE IN INDIA"],
        ["10","105","22","0","0","0","Arial","Mfg:Raylogic Control Systems Pvt Ltd,"],
        ["10","125","22","0","0","0","Arial","Unit 6,3rd Flr,Hi-Life, Sir P.M.Road,"],
        ["10","145","22","0","0","0","Arial","Santacruz(West),Mumbai 400054."]
        ]
    }
}
