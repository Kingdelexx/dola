from django.test import TestCase
from django.contrib.auth.models import User
from api.models import UserProfile, ProgressLog
from api.views import calculate_skills, calculate_weekly_journey

class DolaCodeCurriculumTests(TestCase):
    def setUp(self):
        # Create student
        self.student = User.objects.create_user(username="student_sam", email="student@dola.com", password="passWord123!")
        self.profile = UserProfile.objects.create(
            user=self.student,
            role="student",
            stage1_progress=20,
            stage2_progress=2,
            stage3_progress=0,
            stage4_progress=0
        )
        self.parent = User.objects.create_user(username="parent_sam", email="parent@dola.com", password="passWord123!")
        UserProfile.objects.create(user=self.parent, role="parent")

    def test_skills_calculation(self):
        skills = calculate_skills(self.profile)
        # Should calculate percentages for 8 learning competencies
        self.assertIn("numeracy_pattern_recognition", skills)
        self.assertIn("logical_reasoning", skills)
        self.assertIn("sequencing", skills)
        self.assertIn("problem_decomposition", skills)
        self.assertIn("computational_thinking", skills)
        self.assertIn("coding_application", skills)
        self.assertIn("debugging", skills)
        self.assertIn("creative_problem_solving", skills)
        
        # Verify numeracy index is positive because stage1_progress > 0
        self.assertGreater(skills["numeracy_pattern_recognition"], 0)

    def test_weekly_journey(self):
        journey = calculate_weekly_journey(self.student, self.profile)
        self.assertIn("title", journey)
        self.assertIn("journey_level_label", journey)
        self.assertIn("journey_group", journey)

    def test_registration_band_assignment(self):
        class MockRequest:
            def __init__(self, data):
                self.data = data
        from api.serializers import UserSerializer
        
        # Test Discoverer age (<= 8)
        request = MockRequest({'role': 'student', 'profile': {'age': 7, 'coding_experience': 'none'}})
        serializer = UserSerializer(data={'username': 'test_disc', 'email': 'test_disc@dola.com', 'password': 'passWord123!'}, context={'request': request})
        self.assertTrue(serializer.is_valid())
        user = serializer.save()
        self.assertEqual(user.profile.learning_band, 'Discoverer')

        # Test Explorer age (9 to 11)
        request = MockRequest({'role': 'student', 'profile': {'age': 10, 'coding_experience': 'some'}})
        serializer = UserSerializer(data={'username': 'test_exp', 'email': 'test_exp@dola.com', 'password': 'passWord123!'}, context={'request': request})
        self.assertTrue(serializer.is_valid())
        user = serializer.save()
        self.assertEqual(user.profile.learning_band, 'Explorer')

        # Test Builder age (12 to 14)
        request = MockRequest({'role': 'student', 'profile': {'age': 13, 'coding_experience': 'expert'}})
        serializer = UserSerializer(data={'username': 'test_bld', 'email': 'test_bld@dola.com', 'password': 'passWord123!'}, context={'request': request})
        self.assertTrue(serializer.is_valid())
        user = serializer.save()
        self.assertEqual(user.profile.learning_band, 'Builder')

        # Test Innovator age (>= 15)
        request = MockRequest({'role': 'student', 'profile': {'age': 16, 'coding_experience': 'some'}})
        serializer = UserSerializer(data={'username': 'test_inn', 'email': 'test_inn@dola.com', 'password': 'passWord123!'}, context={'request': request})
        self.assertTrue(serializer.is_valid())
        user = serializer.save()
        self.assertEqual(user.profile.learning_band, 'Innovator')

    def test_submit_diagnostic(self):
        from rest_framework.test import APIClient
        from api.models import StudentCompetency
        
        client = APIClient()
        client.force_authenticate(user=self.student)
        
        response = client.post('/api/user/onboarding-diagnostic/', {'score': 4}, format='json')
        self.assertEqual(response.status_code, 200)
        
        self.profile.refresh_from_db()
        self.assertEqual(self.profile.starting_score, 4)
        
        # Verify student competency is automatically initialized
        comp = StudentCompetency.objects.filter(user=self.student).first()
        self.assertIsNotNone(comp)
        self.assertEqual(comp.status, 'INTRODUCED')


class WebDevStudioAPITests(TestCase):
    def setUp(self):
        from rest_framework.test import APIClient
        from api.models import WebChallenge

        self.client = APIClient()
        self.student = User.objects.create_user(username="web_kid", email="kid@dola.com", password="password123", is_staff=True)
        self.profile = UserProfile.objects.create(user=self.student, role="student", points=10)
        self.client.force_authenticate(user=self.student)

        self.challenge = WebChallenge.objects.create(
            slug="hero-badge",
            title="Superhero Badge Challenge",
            stage_order=1,
            instructions_markdown="Build a card with an `<h1>` and a `<button>`",
            starter_html="<div class='card'></div>",
            starter_css=".card { background: black; }",
            solution_criteria={"required_tags": ["h1", "button"], "required_classes": ["card"]},
            reward_xp=50
        )

    def test_get_web_challenge_detail(self):
        response = self.client.get('/api/web-studio/challenges/hero-badge/')
        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.data.get('success'))
        self.assertEqual(response.data['challenge']['slug'], 'hero-badge')

    def test_save_draft(self):
        payload = {
            "slug": "hero-badge",
            "saved_html": "<div class='card'><h1>Draft</h1></div>",
            "saved_css": ".card { color: red; }"
        }
        response = self.client.post('/api/web-studio/save-draft/', payload, format='json')
        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.data.get('success'))

        # Verify DB state
        from api.models import StudentChallengeProgress
        prog = StudentChallengeProgress.objects.get(student=self.student, challenge=self.challenge)
        self.assertEqual(prog.saved_html, "<div class='card'><h1>Draft</h1></div>")

    def test_submit_valid_solution(self):
        payload = {
            "slug": "hero-badge",
            "html": "<div class='card'><h1>HERO LEO</h1><button>GO</button></div>",
            "css": ".card { background: gold; }"
        }
        response = self.client.post('/api/web-studio/submit/', payload, format='json')
        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.data.get('success'))
        self.assertTrue(response.data.get('is_completed'))
        self.assertEqual(response.data.get('reward_xp'), 50)

        # Check XP awarded to profile
        self.profile.refresh_from_db()
        self.assertEqual(self.profile.points, 60) # 10 + 50 = 60

    def test_submit_empty_malformed_and_nested_html(self):
        # 1. Empty code
        res_empty = self.client.post('/api/web-studio/submit/', {"slug": "hero-badge", "html": "", "css": ""}, format='json')
        self.assertEqual(res_empty.status_code, 200)
        self.assertFalse(res_empty.data.get('success'))

        # 2. Malformed HTML
        res_malformed = self.client.post('/api/web-studio/submit/', {"slug": "hero-badge", "html": "<div class='card'<h1<button>invalid>>", "css": "invalid {"}, format='json')
        self.assertEqual(res_malformed.status_code, 200)
        self.assertIsInstance(res_malformed.data.get('criteria_results'), list)

        # 3. Deeply nested HTML
        nested_html = "<div><div><div class='card'><h1>Nested</h1><button>Press</button></div></div></div>"
        res_nested = self.client.post('/api/web-studio/submit/', {"slug": "hero-badge", "html": nested_html, "css": ".card { }"}, format='json')
        self.assertEqual(res_nested.status_code, 200)
        self.assertTrue(res_nested.data.get('success'))


class AppDevStudioAPITests(TestCase):
    def setUp(self):
        from rest_framework.test import APIClient
        from api.models import AppChallenge

        self.client = APIClient()
        self.student = User.objects.create_user(username="app_kid", email="app_kid@dola.com", password="password123", is_staff=True)
        self.profile = UserProfile.objects.create(user=self.student, role="student", points=20)
        self.client.force_authenticate(user=self.student)

        self.challenge = AppChallenge.objects.create(
            slug="test-hello-app",
            title="My First Hello App",
            class_number=1,
            stage_order=1,
            instructions_markdown="Build a phone app with a label and button",
            starter_screens=[{
                "id": "s1",
                "elements": [
                    {"id": "l1", "type": "label", "text": "Hello"},
                    {"id": "b1", "type": "button", "text": "Tap Me", "events": {"click": "greet()"}}
                ]
            }],
            starter_code="onEvent('b1', 'click', () => {});",
            solution_criteria={"required_elements": ["button", "label"], "required_events": ["click"]},
            reward_xp=60
        )

    def test_get_app_challenge_detail(self):
        response = self.client.get('/api/app-studio/challenges/test-hello-app/')
        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.data.get('success'))
        self.assertEqual(response.data['challenge']['slug'], 'test-hello-app')

    def test_save_app_draft(self):
        payload = {
            "slug": "test-hello-app",
            "saved_screens": [{"id": "s1", "elements": [{"id": "b1", "type": "button"}]}],
            "saved_code": "let x = 1;"
        }
        response = self.client.post('/api/app-studio/save-draft/', payload, format='json')
        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.data.get('success'))

    def test_submit_valid_app_solution(self):
        payload = {
            "slug": "test-hello-app",
            "screens": [{"id": "s1", "elements": [{"id": "l1", "type": "label"}, {"id": "b1", "type": "button", "events": {"click": "on"}}]}],
            "code": "onEvent('b1', 'click', () => {});"
        }
        response = self.client.post('/api/app-studio/submit/', payload, format='json')
        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.data.get('success'))
        self.profile.refresh_from_db()
        self.assertEqual(self.profile.points, 80) # 20 + 60 = 80


class PythonStudioAPITests(TestCase):
    def setUp(self):
        from rest_framework.test import APIClient
        from api.models import PythonChallenge

        self.client = APIClient()
        self.student = User.objects.create_user(username="py_kid", email="py_kid@dola.com", password="password123", is_staff=True)
        self.profile = UserProfile.objects.create(user=self.student, role="student", points=30)
        self.client.force_authenticate(user=self.student)

        self.challenge = PythonChallenge.objects.create(
            slug="test-robo-motion",
            title="Class 1: Robo Motion Island",
            class_number=1,
            stage_order=1,
            instructions_markdown="Navigate and collect energy crystals with Python commands.",
            what_to_achieve="Collect 3 power crystals with hero.move_right() and hero.collect().",
            starter_code="hero.move_right(2)\nhero.collect()",
            game_config={"scene": "island"},
            solution_criteria={
                "required_methods": ["hero.move_right", "hero.collect"],
                "required_keywords": ["hero"]
            },
            reward_xp=60
        )

    def test_get_python_challenge_detail(self):
        response = self.client.get(f'/api/python-studio/challenges/{self.challenge.slug}/')
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data['challenge']['title'], "Class 1: Robo Motion Island")

    def test_save_python_code_draft(self):
        payload = {
            "slug": self.challenge.slug,
            "saved_code": "hero.move_right(4)\nhero.collect()\nhero.jump()"
        }
        response = self.client.post('/api/python-studio/save-draft/', payload, format='json')
        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.data.get('success'))

    def test_submit_python_solution(self):
        payload = {
            "slug": self.challenge.slug,
            "code": "hero.move_right(3)\nhero.collect()\nhero.jump()"
        }
        response = self.client.post('/api/python-studio/submit/', payload, format='json')
        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.data.get('success'))
        self.profile.refresh_from_db()
        self.assertEqual(self.profile.points, 90)  # 30 + 60 = 90


class PasswordResetAPITests(TestCase):
    def setUp(self):
        from rest_framework.test import APIClient
        from rest_framework.authtoken.models import Token

        self.client = APIClient()
        self.user = User.objects.create_user(
            username="parent_reset",
            email="parent_reset@example.com",
            password="OldPassword123!"
        )
        UserProfile.objects.create(user=self.user, role="parent")
        self.old_token = Token.objects.create(user=self.user)

    def test_password_reset_full_flow(self):
        from unittest.mock import patch
        from urllib.parse import urlparse, parse_qs
        from rest_framework.authtoken.models import Token

        with patch('api.emails._dispatch_email', return_value=True) as mock_dispatch:
            resp = self.client.post(
                '/api/auth/password-reset/',
                {'email': 'parent_reset@example.com'},
                format='json'
            )
            self.assertEqual(resp.status_code, 200)
            self.assertTrue(mock_dispatch.called)

            text_body = mock_dispatch.call_args[0][2]
            reset_line = [line.strip() for line in text_body.splitlines() if '/reset-password?' in line][0]
            parsed = urlparse(reset_line)
            params = parse_qs(parsed.query)
            uid = params['uid'][0]
            token = params['token'][0]

        # Verify valid token
        verify_resp = self.client.post(
            '/api/auth/password-reset/verify/',
            {'uid': uid, 'token': token},
            format='json'
        )
        self.assertEqual(verify_resp.status_code, 200)
        self.assertTrue(verify_resp.data['valid'])

        # Mismatched passwords rejected
        mismatch_resp = self.client.post(
            '/api/auth/password-reset/confirm/',
            {
                'uid': uid,
                'token': token,
                'new_password': 'NewSecurePassword123!',
                'confirm_password': 'DifferentPassword123!'
            },
            format='json'
        )
        self.assertEqual(mismatch_resp.status_code, 400)

        # Confirm password reset
        confirm_resp = self.client.post(
            '/api/auth/password-reset/confirm/',
            {
                'uid': uid,
                'token': token,
                'new_password': 'NewSecurePassword123!',
                'confirm_password': 'NewSecurePassword123!'
            },
            format='json'
        )
        self.assertEqual(confirm_resp.status_code, 200)

        # Old auth token invalidated
        self.assertFalse(Token.objects.filter(key=self.old_token.key).exists())

        # Can log in with new password
        login_resp = self.client.post(
            '/api/auth/login/',
            {'email': 'parent_reset@example.com', 'password': 'NewSecurePassword123!'},
            format='json'
        )
        self.assertEqual(login_resp.status_code, 200)
        self.assertIn('token', login_resp.data)

        # Token cannot be reused
        reuse_resp = self.client.post(
            '/api/auth/password-reset/verify/',
            {'uid': uid, 'token': token},
            format='json'
        )
        self.assertEqual(reuse_resp.status_code, 400)
        self.assertFalse(reuse_resp.data['valid'])

    def test_password_reset_unknown_email_and_invalid_email(self):
        resp_unknown = self.client.post(
            '/api/auth/password-reset/',
            {'email': 'nobody@example.com'},
            format='json'
        )
        self.assertEqual(resp_unknown.status_code, 200)

        resp_invalid = self.client.post(
            '/api/auth/password-reset/',
            {'email': 'not-an-email'},
            format='json'
        )
        self.assertEqual(resp_invalid.status_code, 400)


class SecurityHardeningTests(TestCase):
    def setUp(self):
        from rest_framework.test import APIClient
        self.client = APIClient()
        self.victim = User.objects.create_user(
            username="victim_parent",
            email="victim@example.com",
            password="VictimPassword123!"
        )
        UserProfile.objects.create(user=self.victim, role="parent")

    def test_register_cannot_self_assign_super_admin(self):
        resp = self.client.post(
            '/api/auth/register/',
            {
                'username': 'attacker',
                'email': 'attacker@devnaija.com',
                'password': 'StrongPassword123!',
                'role': 'super_admin'
            },
            format='json'
        )
        self.assertEqual(resp.status_code, 201)
        created = User.objects.get(username='attacker')
        self.assertFalse(created.is_superuser)
        self.assertFalse(created.is_staff)
        self.assertEqual(created.profile.role, 'student')

    def test_google_auth_rejects_raw_email_without_credential(self):
        resp = self.client.post(
            '/api/auth/google/',
            {'email': 'victim@example.com', 'name': 'Attacker'},
            format='json'
        )
        self.assertEqual(resp.status_code, 400)

    def test_claim_parent_account_requires_valid_token(self):
        resp = self.client.post(
            '/api/parent/claim-account/',
            {'email': 'victim@example.com', 'password': 'HackedPassword123!'},
            format='json'
        )
        self.assertEqual(resp.status_code, 400)
        self.victim.refresh_from_db()
        self.assertTrue(self.victim.check_password('VictimPassword123!'))


class MetaCAPITests(TestCase):
    def test_send_meta_subscribe_event_hashes_user_data_and_dedups_event_id(self):
        from unittest.mock import patch, MagicMock
        from types import SimpleNamespace
        import hashlib
        from django.test import override_settings
        from api.meta_capi import send_meta_subscribe_event

        parent = User.objects.create_user(
            username="meta_parent",
            email="MetaParent@Example.com",
            first_name="Ada",
            last_name="Okafor",
            password="StrongPassword123!"
        )
        payment = SimpleNamespace(payment_reference="REF12345", amount=10000, currency="NGN")
        subscription = SimpleNamespace(plan=SimpleNamespace(plan_name="Monthly Family", amount=10000))

        mock_resp = MagicMock(status_code=200, text='{"events_received": 1}')
        mock_client = MagicMock()
        mock_client.__enter__.return_value = mock_client
        mock_client.post.return_value = mock_resp

        with override_settings(META_PIXEL_ID="1158453046588730", META_CAPI_ACCESS_TOKEN="test-token"):
            with patch("api.meta_capi.httpx.Client", return_value=mock_client):
                ok = send_meta_subscribe_event(parent, subscription=subscription, payment=payment, reference="REF12345")

        self.assertTrue(ok)
        self.assertTrue(mock_client.post.called)
        _, kwargs = mock_client.post.call_args
        event = kwargs["json"]["data"][0]
        self.assertEqual(event["event_name"], "Subscribe")
        self.assertEqual(event["event_id"], "sub_REF12345")
        self.assertEqual(event["custom_data"]["currency"], "NGN")
        self.assertEqual(event["custom_data"]["value"], 10000.0)
        expected_email_hash = hashlib.sha256(b"metaparent@example.com").hexdigest()
        self.assertEqual(event["user_data"]["em"][0], expected_email_hash)




