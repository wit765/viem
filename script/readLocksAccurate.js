const { createPublicClient, http, getStorageAt } = require('viem');
const { mainnet } = require('viem/chains');
const { keccak256, encodePacked } = require('viem');

// 创建公共客户端
const client = createPublicClient({
  chain: mainnet,
  transport: http()
});

// 计算数组元素的存储槽位
function calculateArrayElementSlot(arraySlot, index) {
  // 对于动态数组，元素存储在 keccak256(abi.encode(slot, index)) 位置
  const encoded = encodePacked(['uint256', 'uint256'], [BigInt(arraySlot), BigInt(index)]);
  return keccak256(encoded);
}

// 读取 _locks 数组的所有元素
async function readLocksArray(contractAddress) {
  console.log('正在读取 _locks 数组...\n');
  
  // _locks 数组的存储槽位 (假设是第一个状态变量，槽位为 0)
  const arraySlot = 0;
  
  try {
    // 首先读取数组长度
    const lengthData = await getStorageAt(client, {
      address: contractAddress,
      slot: `0x${arraySlot.toString(16).padStart(64, '0')}`
    });
    
    const arrayLength = parseInt(lengthData.slice(2), 16);
    console.log(`数组长度: ${arrayLength}\n`);
    
    // 读取每个 LockInfo 结构体
    for (let i = 0; i < arrayLength; i++) {
      // 计算数组元素的存储槽位
      const elementSlot = calculateArrayElementSlot(arraySlot, i);
      
      // LockInfo 结构体布局:
      // - user (address): 20 字节
      // - startTime (uint64): 8 字节  
      // - amount (uint256): 32 字节
      // 总共需要 2 个存储槽位 (32 + 32 = 64 字节)
      
      // 读取第一个槽位 (user + startTime)
      const slot1Data = await getStorageAt(client, {
        address: contractAddress,
        slot: elementSlot
      });
      
      // 读取第二个槽位 (amount)
      const slot2Data = await getStorageAt(client, {
        address: contractAddress,
        slot: elementSlot + 1n
      });
      
      // 解析数据
      const user = `0x${slot1Data.slice(26)}`; // address 是最后 20 字节
      const startTime = BigInt(`0x${slot1Data.slice(2, 18)}`); // uint64 是前 8 字节
      const amount = BigInt(slot2Data); // uint256 是完整的第二个槽位
      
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