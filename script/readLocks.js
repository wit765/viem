const { createPublicClient, http, getStorageAt, parseAbiItem, decodeAbiParameters } = require('viem');
const { mainnet } = require('viem/chains');

// 创建公共客户端
const client = createPublicClient({
  chain: mainnet,
  transport: http()
});

// esRNT 合约的 ABI 片段
const lockInfoAbi = [
  {
    type: 'tuple',
    components: [
      { name: 'user', type: 'address' },
      { name: 'startTime', type: 'uint64' },
      { name: 'amount', type: 'uint256' }
    ]
  }
];

// 计算存储槽位的函数
function calculateArraySlot(arraySlot, index) {
  return BigInt(arraySlot) + BigInt(index);
}

// 计算结构体存储槽位的函数
function calculateStructSlot(baseSlot, structIndex, structSize) {
  return BigInt(baseSlot) + BigInt(structIndex) * BigInt(structSize);
}

// 读取 _locks 数组的所有元素
async function readLocksArray(contractAddress) {
  console.log('正在读取 _locks 数组...\n');
  
  // _locks 数组的存储槽位 (keccak256(abi.encode(0, 0))) 
  // 这里假设 _locks 是第一个状态变量，槽位为 0
  const arraySlot = '0x0000000000000000000000000000000000000000000000000000000000000000';
  
  try {
    // 首先读取数组长度
    const lengthData = await getStorageAt(client, {
      address: contractAddress,
      slot: arraySlot
    });
    
    const arrayLength = parseInt(lengthData.slice(2), 16);
    console.log(`数组长度: ${arrayLength}\n`);
    
    // 读取每个 LockInfo 结构体
    for (let i = 0; i < arrayLength; i++) {
      // 计算数组元素的存储槽位
      const elementSlot = calculateArraySlot(
        BigInt('0x290decd9548b62a8d60345a988386fc84ba6bc95484008f6362f93160ef3e563'), // keccak256(abi.encode(0, 0))
        i
      );
      
      // LockInfo 结构体包含 3 个字段，每个字段占用一个槽位
      // 读取 user (address)
      const userSlot = elementSlot;
      const userData = await getStorageAt(client, {
        address: contractAddress,
        slot: userSlot
      });
      
      // 读取 startTime (uint64) - 与 amount (uint256) 在同一个槽位
      const timeAmountSlot = elementSlot + 1n;
      const timeAmountData = await getStorageAt(client, {
        address: contractAddress,
        slot: timeAmountSlot
      });
      
      // 解析数据
      const user = `0x${userData.slice(26)}`; // address 是 20 字节
      const startTime = BigInt(`0x${timeAmountData.slice(2, 18)}`); // uint64 是前 8 字节
      const amount = BigInt(`0x${timeAmountData.slice(18)}`); // uint256 是后 32 字节
      
      console.log(`locks[${i}]: user: ${user}, startTime: ${startTime}, amount: ${amount}`);
    }
    
  } catch (error) {
    console.error('读取存储时出错:', error);
  }
}

// 使用示例
const contractAddress = '0x...'; // 替换为实际的合约地址

// 如果你有本地运行的节点，可以使用本地地址
// const contractAddress = '0x5FbDB2315678afecb367f032d93F642f64180aa3'; // 本地部署的地址

console.log('开始读取 esRNT 合约的 _locks 数组...');
readLocksArray(contractAddress); 