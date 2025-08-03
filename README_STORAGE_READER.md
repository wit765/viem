# Viem 存储读取器

这个项目演示了如何使用 Viem 的 `getStorageAt` 方法从智能合约中读取 `_locks` 数组的所有元素值。

## 项目结构

```
├── src/
│   └── esRNT.sol          # esRNT 合约，包含 LockInfo 结构体和 _locks 数组
├── script/
│   ├── Deploy.s.sol       # Foundry 部署脚本
│   ├── readLocks.js       # 使用 Viem 读取存储的脚本
│   ├── readLocksAccurate.js # 更准确的存储读取脚本
│   └── testReadLocks.js   # 本地测试脚本
└── package.json           # Node.js 依赖管理
```

## 安装依赖

```bash
npm install
```

## 使用方法

### 1. 部署合约

首先启动本地节点（如果还没有运行）：
```bash
anvil
```

然后部署合约：
```bash
forge script script/Deploy.s.sol --rpc-url http://localhost:8545 --broadcast
```

### 2. 读取存储数据

使用 Viem 读取 `_locks` 数组：

```bash
# 使用本地测试脚本
node script/testReadLocks.js

# 或者使用主网脚本（需要修改合约地址）
node script/readLocksAccurate.js
```

## 存储布局说明

`LockInfo` 结构体的存储布局：
- `user` (address): 20 字节
- `startTime` (uint64): 8 字节  
- `amount` (uint256): 32 字节

总共需要 2 个存储槽位（32 + 32 = 64 字节）。

## 输出格式

脚本会输出如下格式的数据：
```
locks[0]: user: 0x0000000000000000000000000000000000000001, startTime: 1234567890, amount: 1000000000000000000
locks[1]: user: 0x0000000000000000000000000000000000000002, startTime: 1234567889, amount: 2000000000000000000
...
```

## 注意事项

1. 确保合约地址正确
2. 对于主网使用，需要修改脚本中的合约地址
3. 本地测试需要先部署合约
4. 存储读取依赖于 Solidity 的存储布局规则

## 技术细节

- 使用 `keccak256(abi.encode(slot, index))` 计算动态数组元素的存储位置
- 正确处理结构体字段的打包和解析
- 支持 BigInt 处理大数值 