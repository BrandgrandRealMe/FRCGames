<script lang="ts">
    import { House, Trophy, Camera } from "lucide-svelte";
    import { page } from "$app/state";
</script>

<nav>
    <div class="nav-content">
        <a href="/" class="logo">
            <img
                src="/icons/FRCGames.svg"
                alt="FRCGames"
                width="32"
                height="32"
            />
            <span>FRCGames</span>
        </a>

        <div class="links">
            <a href="/" class:active={page.url.pathname === "/"}>
                <House size={20} />
                <span>Home</span>
            </a>
            <a
                href="/blueprint"
                class:active={page.url.pathname.startsWith("/blueprint")}
            >
                <img src="/icons/blueprint.svg" alt="BluePrint" height="20" />
                <span>BluePrint</span>
            </a>
        </div>
    </div>
</nav>

<style>
    nav {
        position: sticky;
        top: 0;
        z-index: 1000;
        background: rgba(15, 23, 42, 0.8);
        backdrop-filter: blur(20px);
        border-bottom: 1px solid rgba(255, 255, 255, 0.05);
        padding: 0.8rem 1.5rem;
    }

    .nav-content {
        max-width: 1200px;
        margin: 0 auto;
        display: flex;
        justify-content: space-between;
        align-items: center;
    }

    .logo {
        display: flex;
        align-items: center;
        gap: 0.8rem;
        text-decoration: none;
        color: white;
        font-weight: 900;
        font-size: 1.25rem;
        letter-spacing: -1px;
    }

    .logo img {
        filter: invert(1);
    }

    .links {
        display: flex;
        gap: 1.5rem;
    }

    .links a {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        text-decoration: none;
        color: rgba(255, 255, 255, 0.6);
        font-size: 0.95rem;
        font-weight: 600;
        transition: all 0.2s;
        padding: 0.5rem 1rem;
        border-radius: 99px;
    }

    .links a:hover {
        color: white;
        background: rgba(255, 255, 255, 0.05);
    }

    .links a.active {
        color: #3b82f6;
        background: rgba(59, 130, 246, 0.1);
    }

    @media (max-width: 640px) {
        .logo span {
            display: none;
        }
        .links a span {
            display: none;
        }
        .links {
            gap: 0.5rem;
        }
    }
</style>
