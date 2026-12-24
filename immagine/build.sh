set -e
cat /w/ca.crt >> /etc/ssl/certs/ca-certificates.crt 2>/dev/null || { mkdir -p /etc/ssl/certs; cp /w/ca.crt /etc/ssl/certs/ca-certificates.crt; }
sed -i 's#cdn.alpinelinux#dl-cdn.alpinelinux#' /etc/apk/repositories
mkdir -p /r/etc/apk; cp -a /etc/apk/repositories /etc/apk/keys /r/etc/apk/
apk add -q squashfs-tools zstd xz kmod cpio findutils
apk --root /r --initdb --arch x86 add -q \
  alpine-baselayout busybox busybox-binsh busybox-extras apk-tools musl-utils bash coreutils findutils grep less file tree sudo \
  python3 py3-requests \
  nmap nmap-scripts tcpdump \
  curl openssh-client dropbear git nano vim tmux socat whois openssl jq xxd sqlite \
  netcat-openbsd iproute2 bind-tools zip unzip \
  hydra ffuf sshpass \
  rsyslog cronie \
  strace ltrace lsof hexyl libcap-utils openssh-keygen \
  mandoc man-pages busybox-doc coreutils-doc bash-doc \
  gmp libgomp libbz2 libpcap
# john the ripper (jumbo), compilato a parte in /w/john
mkdir -p /r/opt /r/usr/local/bin
cp -a /w/john/run /r/opt/john
# john gira dalla sua cartella e lì scrive pot/log/rec; togli gli avanzi root-owned della build
# e rendi la cartella scrivibile, se no 'studente' becca "Operation not permitted" / "Permission denied"
rm -f /r/opt/john/john.log /r/opt/john/john.pot /r/opt/john/john.rec
chmod 0777 /r/opt/john
printf '#!/bin/sh\nexec /opt/john/john "$@"\n' > /r/usr/bin/john; chmod +x /r/usr/bin/john
for t in zip2john rar2john gpg2john ssh2john.py pdf2john.pl keepass2john putty2john; do [ -e /r/opt/john/$t ] && ln -sf /opt/john/$t /r/usr/bin/$(basename $t .py); done
test -x /r/opt/john/john && echo "john: ok" || echo "JOHN MANCA"
apk --root /k --initdb --arch x86 --keys-dir /etc/apk/keys --repositories-file /etc/apk/repositories add -q --no-scripts linux-virt busybox-static
ls -la /k/boot
cd /r/usr/lib/python3*; rm -rf test idlelib ensurepip lib2to3 turtledemo tkinter pydoc_data; find /r -name __pycache__ -prune -exec rm -rf {} +
rm -rf /r/var/cache/apk/* /r/usr/share/locale
cp -a /w/rootfs/. /r/
chroot /r /bin/sh /w-setup.sh; rm /r/w-setup.sh
KV=$(ls /k/lib/modules); mkdir -p /i/bin /i/m /i/proc /i/sys /i/dev; cp /k/bin/busybox.static /i/bin/busybox; cp /w/init /i/init; chmod +x /i/init
: > /i/moduli
for m in ata_piix ata_generic sd_mod squashfs overlay af_packet virtio_pci virtio_net ne2k-pci ipv6; do
  modprobe -d /k -S $KV --show-depends $m 2>/dev/null | awk '$1=="insmod"{print $2}' || echo "NO $m"
done | awk '!v[$0]++' | while read f; do [ -f "$f" ] || continue; b=$(basename $f .gz); b=$(basename $b .zst); b=$(basename $b .xz); case $f in *.gz) gzip -dc $f;; *.zst) zstd -dcq $f;; *.xz) xz -dc $f;; *) cat $f;; esac > /i/m/$b; echo $b >> /i/moduli; done
cat /i/moduli | tr '\n' ' '; echo
(cd /i; find . | cpio -o -H newc -R 0:0 2>/dev/null | gzip -9) > /o/initrd.gz
cp /k/boot/vmlinuz-virt /o/vmlinuz
mksquashfs /r /o/disco.sqfs -comp xz -b 256K -Xdict-size 100% -noappend -quiet -no-progress
du -sh /r; ls -la /o
