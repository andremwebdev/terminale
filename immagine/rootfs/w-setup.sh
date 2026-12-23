chmod +x /etc/avvio /usr/local/bin/*
adduser -D -s /bin/bash -g Studente studente
echo 'studente:linux' | chpasswd
echo "export PS1='\[\e[32m\]\u@\h\[\e[0m\]:\[\e[34m\]\w\[\e[0m\]\$ '; export TERM=xterm-256color LANG=C.UTF-8; alias ls='ls --color=auto' ll='ls -la' grep='grep --color=auto'" > /etc/profile.d/terminale.sh
echo '. /etc/profile' > /home/studente/.bashrc; chown studente:studente /home/studente/.bashrc
: > /etc/motd
chmod u+s /usr/bin/tcpdump 2>/dev/null || true
python3 -m compileall -q --invalidation-mode unchecked-hash /usr/lib/python3.14 >/dev/null 2>&1; mandoc -V >/dev/null 2>&1
makewhatis /usr/share/man 2>/dev/null || true
echo 'studente ALL=(ALL) NOPASSWD: ALL' > /etc/sudoers.d/studente; chmod 440 /etc/sudoers.d/studente
mkdir -p /etc/dropbear; dropbearkey -t ed25519 -f /etc/dropbear/dropbear_ed25519_host_key >/dev/null 2>&1
echo 'export PAGER=less JOHN=/opt/john' >> /etc/profile.d/terminale.sh
