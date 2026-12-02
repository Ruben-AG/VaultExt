E2E Sprint1 implementation sample with Chrome Identity + PBKDF2 + AES-GCM + Vault flow.
# VaultExt E2E Test Package

## Manual de testeo

### Preparacion
1. npm install
2. npm test

### Caso 1 - Crear Vault
- Inicializar con password y profileId
- Verificar ownerProfileId
- Verificar accounts vacio

### Caso 2 - Unlock correcto
- Mismo profileId
- Password correcta
- Debe recuperar VaultKey

### Caso 3 - Cuenta Chrome distinta
- profileId distinto
- Debe lanzar error

### Caso 4 - Cifrado
- Cifrar secreto TOTP
- Verificar que ciphertext != secreto

### Caso 5 - TOTP
- Generar codigo de 6 digitos
