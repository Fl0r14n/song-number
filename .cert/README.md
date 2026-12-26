# Certificate for the dev server

Only needed to open `bun run dev` from another device. On `localhost` everything works without it.

## Install mkcert

```shell
sudo pacman -S mkcert   # Arch
sudo apt install mkcert # Ubuntu, also in WSL
mkcert -install
```

## Create the certificate

In this folder, with the address of your computer in the local network instead of `192.168.1.10`:

```shell
mkcert -key-file key.pem -cert-file cert.pem localhost 127.0.0.1 ::1 192.168.1.10
```

The other device has to trust it too: install `rootCA.pem` from the folder that `mkcert -CAROOT` prints.
