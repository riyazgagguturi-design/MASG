#!/usr/bin/env python3
"""Validate the existing GoDaddy mailbox password and save it as a private Docker secret."""

from getpass import getpass
import os
from pathlib import Path
import smtplib
import ssl
import sys
import tempfile

MAILBOX = "careers@masg.in"
HOST = "smtpout.secureserver.net"
PORT = 465
TARGET = Path("/etc/masg/smtp-password")


def main():
    if os.geteuid() != 0 or not sys.stdin.isatty():
        raise SystemExit("Run with sudo from an interactive OCI terminal.")
    if not TARGET.parent.is_dir() or TARGET.parent.stat().st_mode & 0o077:
        raise SystemExit("The /etc/masg directory must be private.")

    password = getpass(f"GoDaddy mailbox password for {MAILBOX}: ")
    if not password:
        raise SystemExit("No password entered.")
    try:
        with smtplib.SMTP_SSL(HOST, PORT, timeout=12, context=ssl.create_default_context()) as smtp:
            smtp.login(MAILBOX, password)
    except smtplib.SMTPAuthenticationError as exc:
        raise SystemExit(f"GoDaddy rejected SMTP sign-in (SMTP {exc.smtp_code}).")
    except (OSError, smtplib.SMTPException) as exc:
        raise SystemExit(f"GoDaddy SMTP verification could not complete ({type(exc).__name__}).")

    descriptor, temporary = tempfile.mkstemp(dir=TARGET.parent, prefix=".smtp-")
    try:
        with os.fdopen(descriptor, "wb") as file:
            file.write(password.encode("utf-8"))
            os.fchown(file.fileno(), 0, 1000)
            os.fchmod(file.fileno(), 0o440)
        os.replace(temporary, TARGET)
    finally:
        if os.path.exists(temporary):
            os.unlink(temporary)
    print("GoDaddy SMTP sign-in verified. The private Docker secret is ready.")


if __name__ == "__main__":
    main()
