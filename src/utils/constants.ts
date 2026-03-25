export const SESSION_DIR = '.agent-monitor';
export const SESSION_FILE = 'session.json';

// Signal weights (must sum to 1.0)
export const WEIGHT_REPEATED_EDITS = 0.25;
export const WEIGHT_REGRESSION_RISK = 0.25;
export const WEIGHT_LARGE_DIFF = 0.20;
export const WEIGHT_HALLUCINATED_IMPORTS = 0.15;
export const WEIGHT_CONTEXT_COMPLEXITY = 0.15;

// Thresholds
export const REPEAT_EDIT_THRESHOLD = 3;
export const REPEAT_EDIT_PENALTY = 15;
export const REGRESSION_PENALTY = 20;
export const LARGE_DIFF_MEDIAN_MULTIPLIER = 3;
export const LARGE_DIFF_ABSOLUTE_THRESHOLD = 500;
export const LARGE_DIFF_PENALTY = 20;
export const HALLUCINATED_IMPORT_PENALTY = 25;

// Risk level boundaries
export const RISK_LOW_MIN = 75;
export const RISK_MEDIUM_MIN = 50;
export const RISK_HIGH_MIN = 25;

// Node.js builtin modules
export const NODE_BUILTINS = new Set([
  'assert', 'async_hooks', 'buffer', 'child_process', 'cluster', 'console',
  'constants', 'crypto', 'dgram', 'diagnostics_channel', 'dns', 'domain',
  'events', 'fs', 'http', 'http2', 'https', 'inspector', 'module', 'net',
  'os', 'path', 'perf_hooks', 'process', 'punycode', 'querystring', 'readline',
  'repl', 'stream', 'string_decoder', 'sys', 'timers', 'tls', 'trace_events',
  'tty', 'url', 'util', 'v8', 'vm', 'wasi', 'worker_threads', 'zlib',
]);

// Python standard library modules (top-level)
export const PYTHON_STDLIB = new Set([
  '__future__', '_thread', 'abc', 'aifc', 'argparse', 'array', 'ast',
  'asynchat', 'asyncio', 'asyncore', 'atexit', 'base64', 'bdb', 'binascii',
  'binhex', 'bisect', 'builtins', 'bz2', 'calendar', 'cgi', 'cgitb',
  'chunk', 'cmath', 'cmd', 'code', 'codecs', 'codeop', 'collections',
  'colorsys', 'compileall', 'concurrent', 'configparser', 'contextlib',
  'contextvars', 'copy', 'copyreg', 'cProfile', 'crypt', 'csv', 'ctypes',
  'curses', 'dataclasses', 'datetime', 'dbm', 'decimal', 'difflib', 'dis',
  'distutils', 'doctest', 'email', 'encodings', 'enum', 'errno', 'faulthandler',
  'fcntl', 'filecmp', 'fileinput', 'fnmatch', 'fractions', 'ftplib',
  'functools', 'gc', 'getopt', 'getpass', 'gettext', 'glob', 'grp', 'gzip',
  'hashlib', 'heapq', 'hmac', 'html', 'http', 'idlelib', 'imaplib', 'imghdr',
  'imp', 'importlib', 'inspect', 'io', 'ipaddress', 'itertools', 'json',
  'keyword', 'lib2to3', 'linecache', 'locale', 'logging', 'lzma', 'mailbox',
  'mailcap', 'marshal', 'math', 'mimetypes', 'mmap', 'modulefinder',
  'multiprocessing', 'netrc', 'nis', 'nntplib', 'numbers', 'operator', 'optparse',
  'os', 'ossaudiodev', 'pathlib', 'pdb', 'pickle', 'pickletools', 'pipes',
  'pkgutil', 'platform', 'plistlib', 'poplib', 'posix', 'posixpath', 'pprint',
  'profile', 'pstats', 'pty', 'pwd', 'py_compile', 'pyclbr', 'pydoc',
  'queue', 'quopri', 'random', 're', 'readline', 'reprlib', 'resource',
  'rlcompleter', 'runpy', 'sched', 'secrets', 'select', 'selectors', 'shelve',
  'shlex', 'shutil', 'signal', 'site', 'smtpd', 'smtplib', 'sndhdr',
  'socket', 'socketserver', 'sqlite3', 'ssl', 'stat', 'statistics', 'string',
  'stringprep', 'struct', 'subprocess', 'sunau', 'symtable', 'sys', 'sysconfig',
  'syslog', 'tabnanny', 'tarfile', 'telnetlib', 'tempfile', 'termios', 'test',
  'textwrap', 'threading', 'time', 'timeit', 'tkinter', 'token', 'tokenize',
  'tomllib', 'trace', 'traceback', 'tracemalloc', 'tty', 'turtle', 'turtledemo',
  'types', 'typing', 'unicodedata', 'unittest', 'urllib', 'uu', 'uuid',
  'venv', 'warnings', 'wave', 'weakref', 'webbrowser', 'winreg', 'winsound',
  'wsgiref', 'xdrlib', 'xml', 'xmlrpc', 'zipapp', 'zipfile', 'zipimport',
  'zlib', '_io', '_csv', '_json',
]);

// Go standard library packages (common ones)
export const GO_STDLIB = new Set([
  'archive/tar', 'archive/zip', 'bufio', 'bytes', 'compress/bzip2',
  'compress/flate', 'compress/gzip', 'compress/lzw', 'compress/zlib',
  'container/heap', 'container/list', 'container/ring', 'context', 'crypto',
  'crypto/aes', 'crypto/cipher', 'crypto/des', 'crypto/dsa', 'crypto/ecdsa',
  'crypto/ed25519', 'crypto/elliptic', 'crypto/hmac', 'crypto/md5',
  'crypto/rand', 'crypto/rc4', 'crypto/rsa', 'crypto/sha1', 'crypto/sha256',
  'crypto/sha512', 'crypto/subtle', 'crypto/tls', 'crypto/x509',
  'database/sql', 'database/sql/driver', 'debug/dwarf', 'debug/elf',
  'debug/gosym', 'debug/macho', 'debug/pe', 'debug/plan9obj', 'embed',
  'encoding', 'encoding/ascii85', 'encoding/asn1', 'encoding/base32',
  'encoding/base64', 'encoding/binary', 'encoding/csv', 'encoding/gob',
  'encoding/hex', 'encoding/json', 'encoding/pem', 'encoding/xml',
  'errors', 'expvar', 'flag', 'fmt', 'go/ast', 'go/build', 'go/constant',
  'go/doc', 'go/format', 'go/importer', 'go/parser', 'go/printer',
  'go/scanner', 'go/token', 'go/types', 'hash', 'hash/adler32', 'hash/crc32',
  'hash/crc64', 'hash/fnv', 'hash/maphash', 'html', 'html/template',
  'image', 'image/color', 'image/draw', 'image/gif', 'image/jpeg',
  'image/png', 'index/suffixarray', 'io', 'io/fs', 'io/ioutil', 'log',
  'log/slog', 'log/syslog', 'maps', 'math', 'math/big', 'math/bits',
  'math/cmplx', 'math/rand', 'mime', 'mime/multipart', 'mime/quotedprintable',
  'net', 'net/http', 'net/http/cgi', 'net/http/cookiejar', 'net/http/fcgi',
  'net/http/httptest', 'net/http/httptrace', 'net/http/httputil', 'net/http/pprof',
  'net/mail', 'net/netip', 'net/rpc', 'net/rpc/jsonrpc', 'net/smtp',
  'net/textproto', 'net/url', 'os', 'os/exec', 'os/signal', 'os/user',
  'path', 'path/filepath', 'plugin', 'reflect', 'regexp', 'regexp/syntax',
  'runtime', 'runtime/cgo', 'runtime/debug', 'runtime/metrics', 'runtime/pprof',
  'runtime/trace', 'slices', 'sort', 'strconv', 'strings', 'sync',
  'sync/atomic', 'syscall', 'testing', 'testing/fstest', 'testing/iotest',
  'testing/quick', 'text/scanner', 'text/tabwriter', 'text/template',
  'text/template/parse', 'time', 'unicode', 'unicode/utf16', 'unicode/utf8',
  'unsafe',
]);
