<?php
// Central nav definition — each phase adds its own resource's entry here (grouped the same
// way the original Next.js admin's Sidebar.tsx grouped them) rather than hardcoding links
// into layout_top.php. A link to a page that doesn't exist yet just won't be shown until
// that phase adds it.
return [
    'Overview' => [
        ['index.php', 'Dashboard'],
    ],
    // Phase 1/2 (simple CRUD) and later phases append their entries into the groups below.
    'Content' => [
        ['categories.php', 'Categories'],
        ['subjects.php', 'Subjects'],
        ['chapters.php', 'Chapters'],
        ['institutions.php', 'Institutions'],
        ['courses.php', 'Courses'],
    ],
    'Exams' => [
        ['exams.php', 'Exams'],
        ['live-sessions.php', 'Live Sessions'],
    ],
    'Site' => [
        ['free-resources.php', 'Free Resources'],
        ['banners.php', 'Banners'],
        ['notices.php', 'Notices'],
        ['mentor-brands.php', 'Mentor Brands'],
        ['routines.php', 'Routines'],
    ],
    'People' => [
        ['students.php', 'Students'],
        ['team.php', 'Team'],
    ],
    'Settings' => [
        ['settings.php', 'Settings'],
    ],
];
