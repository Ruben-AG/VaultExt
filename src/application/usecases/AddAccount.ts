import { v4 as uuid } from 'uuid';
import { enc } from '../../infrastructure/crypto/AES';
import { Account } from '../../domain/entities/Account';
export async function addAccount(secret:string,issuer:string,accountName:string,vaultKey:CryptoKey):Promise<Account>{if(!secret.trim())throw new Error('TOTP secret is required');return{id:uuid(),issuer,accountName,ciphertext:await enc(secret.trim(),vaultKey),createdAt:new Date().toISOString()};}