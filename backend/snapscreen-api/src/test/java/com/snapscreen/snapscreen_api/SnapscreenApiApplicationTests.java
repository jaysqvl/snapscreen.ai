package com.snapscreen.snapscreen_api;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ActiveProfiles("test")
@SpringBootTest
@AutoConfigureMockMvc
class SnapscreenApiApplicationTests {

	@Autowired
	MockMvc mvc;

	@Test
	void healthIsPublicAndResumesRequireAnAuthenticatedUser() throws Exception {
		mvc.perform(get("/api/public/auth/health")).andExpect(status().isOk());
		mvc.perform(get("/api/resumes")).andExpect(status().isForbidden());
	}

}
