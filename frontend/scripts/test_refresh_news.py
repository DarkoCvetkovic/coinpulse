import io
import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch
import refresh_news


class PublisherFeedsTest(unittest.TestCase):
    def test_rss_limits_excerpts_to_licensed_sources_and_preserves_source_links(self):
        xml = b'<rss><channel><item><title>Release</title><link>https://example.org/release</link><pubDate>Thu, 03 Dec 2026 09:00:00 GMT</pubDate><description>&lt;p&gt;Release details &amp;amp; context.&lt;/p&gt;</description></item><item><title>Unsafe</title><link>https://other.example/release</link><pubDate>Thu, 03 Dec 2026 09:00:00 GMT</pubDate></item></channel></rss>'
        with patch.object(refresh_news, 'urlopen', return_value=io.BytesIO(xml)):
            rows = refresh_news.fetch('Ethereum Foundation', 'example.org', '/feed')
        self.assertEqual(len(rows), 1)
        self.assertEqual(rows[0]['date'], '2026-12-03')
        self.assertNotIn('<p>', rows[0]['excerpt'])
        with patch.object(refresh_news, 'urlopen', return_value=io.BytesIO(xml)):
            self.assertNotIn('excerpt', refresh_news.fetch('Bitcoin Core', 'example.org', '/feed')[0])

    def test_feed_outage_retains_previous_snapshot(self):
        with tempfile.TemporaryDirectory() as directory:
            target = Path(directory) / 'news.json'
            previous = [{'source': 'Bitcoin Core', 'title': 'Last release', 'url': 'https://bitcoincore.org/release', 'date': '2026-12-01'}]
            target.write_text(json.dumps(previous))
            with patch.object(refresh_news, 'target', target), patch.object(refresh_news, 'fetch', side_effect=OSError('offline')):
                refresh_news.main()
            self.assertEqual(json.loads(target.read_text()), previous)


if __name__ == '__main__':
    unittest.main()
