package com.healthdekho.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

/**
 * Single Page Application (SPA) controller responsible for
 * forwarding React Router navigation requests to index.html.
 *
 * Allows the React frontend and Spring Boot backend to run
 * together inside a single executable JAR.
 *
 * REST API endpoints remain independently managed by
 * ApiController and protected by Spring Security.
 */
@Controller
public class SpaController {

    /**
     * Forwards supported frontend routes to the React
     * application entry point.
     *
     * Supports direct URL navigation and browser refresh
     * without returning a server-side 404 error.
     *
     * @return Internal forward to the React application.
     */
    @GetMapping({
            "/login",
            "/dashboard",
            "/recommendations",
            "/registration",
            "/payments",
            "/search"
    })
    public String forwardToFrontend() {

        return "forward:/index.html";
    }
}