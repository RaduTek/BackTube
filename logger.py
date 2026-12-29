import logging

from config import config

logger = logging.getLogger(__name__)
logger.setLevel(config.log_level)

console = logging.StreamHandler()
console.setFormatter(logging.Formatter(
    '[%(asctime)s] [%(levelname)s] %(message)s',
    datefmt='%d/%b/%Y %H:%M:%S',
))

logger.addHandler(console)
