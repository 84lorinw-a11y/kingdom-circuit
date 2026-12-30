from unittest import TestCase, main

from trigger import verified_release


class PublicationTest(TestCase):
    def test_requires_live_and_source_proof_for_this_exact_successful_release(self):
        sha = 'a' * 40
        day = '2026-12-12'
        stages = dict.fromkeys(('source_save','build','deployment','live','freshness'),'success')
        result = dict(runId=123,attempt=2,savedSourceSha=sha,catalogDay=day,conclusion='success',stages=stages.copy())
        manifest = dict(asOf=day,releaseId=f'{sha}-123-2')
        deploy = dict(run_id=123,conclusion='success',stages=stages.copy())
        proof = lambda which: verified_release(manifest, {'latest':result}, deploy, which, day)
        self.assertEqual(proof('123'), manifest['releaseId'])
        self.assertIsNone(proof('122'))
        deploy['stages']['live']='failure'
        with self.assertRaises(ValueError): proof('123')
        deploy['stages']['live']='success'
        result['savedSourceSha']='b'*40
        with self.assertRaises(ValueError): proof('123')


if __name__=='__main__': main()
